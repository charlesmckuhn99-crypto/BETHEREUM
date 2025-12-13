from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from decimal import Decimal
from utils.document_generator import DocumentGenerator
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Attachment, FileContent, FileName, FileType, Disposition
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'repoflow-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: Literal['lender', 'borrower', 'admin']
    organization: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    full_name: str
    role: str
    organization: Optional[str] = None
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class CollateralCreate(BaseModel):
    security_type: str
    security_name: str
    quantity: float
    current_value: float
    serial_number: Optional[str] = None

class CollateralResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    owner_id: str
    security_type: str
    security_name: str
    quantity: float
    current_value: float
    serial_number: Optional[str] = None
    status: str
    created_at: str

class TransactionCreate(BaseModel):
    transaction_type: Literal['repo', 'securities_loan']
    counterparty_id: str
    principal_amount: float
    collateral_id: str
    interest_rate: float
    fee_rate: float
    start_date: str
    end_date: str
    terms: Optional[str] = None

class TransactionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    transaction_type: str
    lender_id: str
    borrower_id: str
    principal_amount: float
    collateral_id: str
    interest_rate: float
    fee_rate: float
    total_interest: float
    total_fees: float
    start_date: str
    end_date: str
    status: str
    terms: Optional[str] = None
    created_at: str
    updated_at: str

class DashboardStats(BaseModel):
    total_transactions: int
    active_transactions: int
    completed_transactions: int
    total_volume: float
    total_fees_earned: float
    total_interest_earned: float

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def calculate_interest_and_fees(principal: float, interest_rate: float, fee_rate: float, start_date: str, end_date: str) -> tuple:
    start = datetime.fromisoformat(start_date)
    end = datetime.fromisoformat(end_date)
    days = (end - start).days
    
    # Simple interest calculation
    total_interest = principal * (interest_rate / 100) * (days / 365)
    total_fees = principal * (fee_rate / 100) * (days / 365)
    
    return round(total_interest, 2), round(total_fees, 2)

# Health check endpoint
@api_router.get("/")
async def root():
    return {"status": "healthy", "service": "RepoFlow API"}

# Auth endpoints
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "full_name": user_data.full_name,
        "role": user_data.role,
        "organization": user_data.organization,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    token = create_token(user_id, user_data.email, user_data.role)
    
    user_response = UserResponse(
        id=user_id,
        email=user_data.email,
        full_name=user_data.full_name,
        role=user_data.role,
        organization=user_data.organization,
        created_at=user_doc["created_at"]
    )
    
    return TokenResponse(access_token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_token(user["id"], user["email"], user["role"])
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        role=user["role"],
        organization=user.get("organization"),
        created_at=user["created_at"]
    )
    
    return TokenResponse(access_token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        role=user["role"],
        organization=user.get("organization"),
        created_at=user["created_at"]
    )

# Collateral endpoints
@api_router.post("/collateral", response_model=CollateralResponse)
async def create_collateral(collateral_data: CollateralCreate, current_user: dict = Depends(get_current_user)):
    collateral_id = str(uuid.uuid4())
    collateral_doc = {
        "id": collateral_id,
        "owner_id": current_user["user_id"],
        "security_type": collateral_data.security_type,
        "security_name": collateral_data.security_name,
        "quantity": collateral_data.quantity,
        "current_value": collateral_data.current_value,
        "serial_number": collateral_data.serial_number,
        "status": "available",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.collateral.insert_one(collateral_doc)
    
    return CollateralResponse(**collateral_doc)

@api_router.get("/collateral", response_model=List[CollateralResponse])
async def get_collateral(current_user: dict = Depends(get_current_user)):
    collaterals = await db.collateral.find({"owner_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    return [CollateralResponse(**c) for c in collaterals]

@api_router.get("/collateral/{collateral_id}", response_model=CollateralResponse)
async def get_collateral_by_id(collateral_id: str, current_user: dict = Depends(get_current_user)):
    collateral = await db.collateral.find_one({"id": collateral_id}, {"_id": 0})
    if not collateral:
        raise HTTPException(status_code=404, detail="Collateral not found")
    return CollateralResponse(**collateral)

# Transaction endpoints
@api_router.post("/transactions", response_model=TransactionResponse)
async def create_transaction(txn_data: TransactionCreate, current_user: dict = Depends(get_current_user)):
    # Verify collateral exists and is available
    collateral = await db.collateral.find_one({"id": txn_data.collateral_id}, {"_id": 0})
    if not collateral:
        raise HTTPException(status_code=404, detail="Collateral not found")
    if collateral["status"] != "available":
        raise HTTPException(status_code=400, detail="Collateral is not available")
    
    # Verify counterparty exists
    counterparty = await db.users.find_one({"id": txn_data.counterparty_id}, {"_id": 0})
    if not counterparty:
        raise HTTPException(status_code=404, detail="Counterparty not found")
    
    # Determine lender and borrower based on transaction type and user role
    if txn_data.transaction_type == "repo":
        # In repo: borrower provides collateral, lender provides cash
        if current_user["role"] == "borrower":
            lender_id = txn_data.counterparty_id
            borrower_id = current_user["user_id"]
        else:
            lender_id = current_user["user_id"]
            borrower_id = txn_data.counterparty_id
    else:  # securities_loan
        # In securities loan: lender provides securities, borrower borrows them
        if current_user["role"] == "lender":
            lender_id = current_user["user_id"]
            borrower_id = txn_data.counterparty_id
        else:
            lender_id = txn_data.counterparty_id
            borrower_id = current_user["user_id"]
    
    # Calculate interest and fees
    total_interest, total_fees = calculate_interest_and_fees(
        txn_data.principal_amount,
        txn_data.interest_rate,
        txn_data.fee_rate,
        txn_data.start_date,
        txn_data.end_date
    )
    
    transaction_id = str(uuid.uuid4())
    transaction_doc = {
        "id": transaction_id,
        "transaction_type": txn_data.transaction_type,
        "lender_id": lender_id,
        "borrower_id": borrower_id,
        "principal_amount": txn_data.principal_amount,
        "collateral_id": txn_data.collateral_id,
        "interest_rate": txn_data.interest_rate,
        "fee_rate": txn_data.fee_rate,
        "total_interest": total_interest,
        "total_fees": total_fees,
        "start_date": txn_data.start_date,
        "end_date": txn_data.end_date,
        "status": "active",
        "terms": txn_data.terms,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.transactions.insert_one(transaction_doc)
    
    # Update collateral status
    await db.collateral.update_one(
        {"id": txn_data.collateral_id},
        {"$set": {"status": "locked"}}
    )
    
    return TransactionResponse(**transaction_doc)

@api_router.get("/transactions", response_model=List[TransactionResponse])
async def get_transactions(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user["role"] != "admin":
        query = {
            "$or": [
                {"lender_id": current_user["user_id"]},
                {"borrower_id": current_user["user_id"]}
            ]
        }
    
    transactions = await db.transactions.find(query, {"_id": 0}).to_list(1000)
    return [TransactionResponse(**t) for t in transactions]

@api_router.get("/transactions/{transaction_id}", response_model=TransactionResponse)
async def get_transaction_by_id(transaction_id: str, current_user: dict = Depends(get_current_user)):
    transaction = await db.transactions.find_one({"id": transaction_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Check access rights
    if current_user["role"] != "admin":
        if transaction["lender_id"] != current_user["user_id"] and transaction["borrower_id"] != current_user["user_id"]:
            raise HTTPException(status_code=403, detail="Access denied")
    
    return TransactionResponse(**transaction)

@api_router.patch("/transactions/{transaction_id}/status")
async def update_transaction_status(transaction_id: str, status: str, current_user: dict = Depends(get_current_user)):
    transaction = await db.transactions.find_one({"id": transaction_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    await db.transactions.update_one(
        {"id": transaction_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    # If transaction is completed or cancelled, release collateral
    if status in ["completed", "cancelled"]:
        await db.collateral.update_one(
            {"id": transaction["collateral_id"]},
            {"$set": {"status": "available"}}
        )
    
    return {"message": "Transaction status updated", "status": status}

# Dashboard endpoints
@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user["role"] != "admin":
        query = {
            "$or": [
                {"lender_id": current_user["user_id"]},
                {"borrower_id": current_user["user_id"]}
            ]
        }
    
    all_transactions = await db.transactions.find(query, {"_id": 0}).to_list(1000)
    
    total_transactions = len(all_transactions)
    active_transactions = len([t for t in all_transactions if t["status"] == "active"])
    completed_transactions = len([t for t in all_transactions if t["status"] == "completed"])
    total_volume = sum(t["principal_amount"] for t in all_transactions)
    
    # Calculate fees and interest for the current user
    total_fees_earned = 0
    total_interest_earned = 0
    
    for t in all_transactions:
        if current_user["role"] == "admin" or t["lender_id"] == current_user["user_id"]:
            total_fees_earned += t.get("total_fees", 0)
            total_interest_earned += t.get("total_interest", 0)
    
    return DashboardStats(
        total_transactions=total_transactions,
        active_transactions=active_transactions,
        completed_transactions=completed_transactions,
        total_volume=round(total_volume, 2),
        total_fees_earned=round(total_fees_earned, 2),
        total_interest_earned=round(total_interest_earned, 2)
    )

# User management (admin only)
@api_router.get("/users", response_model=List[UserResponse])
async def get_all_users(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return [UserResponse(**u) for u in users]

# Note: Advanced features endpoints are defined below (documents, payments, emails)
# They need to be moved here before app.include_router

STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', '')
SENDGRID_API_KEY = os.environ.get('SENDGRID_API_KEY', '')
SENDGRID_FROM_EMAIL = os.environ.get('SENDGRID_FROM_EMAIL', 'noreply@repoflow.com')

# Extended Instrument Types
INSTRUMENT_TYPES = [
    'bond', 'corporate_bond', 'treasury', 'equity', 'etf',
    'guarantee', 'bill_of_exchange', 'standby_lc', 'commercial_paper', 'promissory_note',
    'private_placement_note', 'private_placement_memorandum'
]

# Document Models
class DocumentGenerate(BaseModel):
    transaction_id: str
    document_type: Literal['gmra', 'gmsla', 'guarantee', 'bill_of_exchange', 'standby_lc']

class DocumentResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    transaction_id: str
    document_type: str
    status: str
    created_at: str
    file_url: Optional[str] = None

class ESignatureRequest(BaseModel):
    document_id: str
    action: Literal['accept', 'reject']
    signature: Optional[str] = None
    comments: Optional[str] = None

class PaymentCreate(BaseModel):
    transaction_id: str
    amount: float
    currency: str = "usd"
    description: Optional[str] = None

# Documents endpoints
@api_router.post("/documents/generate", response_model=DocumentResponse)
async def generate_document(doc_request: DocumentGenerate, current_user: dict = Depends(get_current_user), request: Request = None):
    """Generate legal documents for transactions"""
    
    # Get transaction
    transaction = await db.transactions.find_one({"id": doc_request.transaction_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Get lender and borrower info
    lender = await db.users.find_one({"id": transaction["lender_id"]}, {"_id": 0})
    borrower = await db.users.find_one({"id": transaction["borrower_id"]}, {"_id": 0})
    
    # Generate document
    doc_generator = DocumentGenerator()
    pdf_content = None
    
    if doc_request.document_type == "gmra":
        pdf_content = doc_generator.generate_gmra(transaction, lender, borrower)
    elif doc_request.document_type == "gmsla":
        collateral = await db.collateral.find_one({"id": transaction["collateral_id"]}, {"_id": 0})
        pdf_content = doc_generator.generate_gmsla(transaction, lender, borrower, collateral)
    elif doc_request.document_type == "guarantee":
        pdf_content = doc_generator.generate_guarantee({
            "id": transaction["id"],
            "guarantor": lender["full_name"],
            "beneficiary": borrower["full_name"],
            "amount": transaction["principal_amount"],
            "expiry_date": transaction["end_date"]
        })
    elif doc_request.document_type == "bill_of_exchange":
        pdf_content = doc_generator.generate_bill_of_exchange({
            "id": transaction["id"],
            "drawer": lender["full_name"],
            "drawee": borrower["full_name"],
            "payee": lender["full_name"],
            "amount": transaction["principal_amount"],
            "issue_date": transaction["start_date"],
            "maturity_date": transaction["end_date"]
        })
    elif doc_request.document_type == "standby_lc":
        pdf_content = doc_generator.generate_standby_lc({
            "id": transaction["id"],
            "issuing_bank": lender.get("organization", "Financial Institution"),
            "beneficiary": borrower["full_name"],
            "applicant": lender["full_name"],
            "amount": transaction["principal_amount"],
            "expiry_date": transaction["end_date"]
        })
    
    # Store document in database
    document_id = str(uuid.uuid4())
    document_doc = {
        "id": document_id,
        "transaction_id": doc_request.transaction_id,
        "document_type": doc_request.document_type,
        "status": "pending_signature",
        "pdf_content": base64.b64encode(pdf_content).decode('utf-8'),
        "lender_signed": False,
        "borrower_signed": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "created_by": current_user["user_id"]
    }
    
    await db.documents.insert_one(document_doc)
    
    # Send email notification
    try:
        await send_document_email(lender["email"], borrower["email"], document_id, doc_request.document_type, pdf_content)
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
    
    return DocumentResponse(
        id=document_id,
        transaction_id=doc_request.transaction_id,
        document_type=doc_request.document_type,
        status="pending_signature",
        created_at=document_doc["created_at"]
    )

@api_router.get("/documents/{document_id}")
async def get_document(document_id: str, current_user: dict = Depends(get_current_user)):
    """Get document details"""
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Don't send PDF content by default
    response = {k: v for k, v in document.items() if k != 'pdf_content'}
    return response

@api_router.get("/documents/{document_id}/download")
async def download_document(document_id: str, current_user: dict = Depends(get_current_user)):
    """Download document PDF"""
    from fastapi.responses import Response
    
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    pdf_content = base64.b64decode(document["pdf_content"])
    
    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=document_{document_id}.pdf"
        }
    )

@api_router.post("/documents/{document_id}/sign")
async def sign_document(document_id: str, signature_request: ESignatureRequest, current_user: dict = Depends(get_current_user)):
    """Accept or reject document signature"""
    
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    transaction = await db.transactions.find_one({"id": document["transaction_id"]}, {"_id": 0})
    
    # Determine if user is lender or borrower
    is_lender = current_user["user_id"] == transaction["lender_id"]
    is_borrower = current_user["user_id"] == transaction["borrower_id"]
    
    if not (is_lender or is_borrower):
        raise HTTPException(status_code=403, detail="Not authorized to sign this document")
    
    # Update signature status
    update_data = {
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    if signature_request.action == "accept":
        if is_lender:
            update_data["lender_signed"] = True
            update_data["lender_signature_date"] = datetime.now(timezone.utc).isoformat()
        elif is_borrower:
            update_data["borrower_signed"] = True
            update_data["borrower_signature_date"] = datetime.now(timezone.utc).isoformat()
        
        # Check if both parties signed
        updated_doc = await db.documents.find_one({"id": document_id}, {"_id": 0})
        if updated_doc:
            lender_signed = update_data.get("lender_signed", updated_doc.get("lender_signed", False))
            borrower_signed = update_data.get("borrower_signed", updated_doc.get("borrower_signed", False))
            
            if lender_signed and borrower_signed:
                update_data["status"] = "fully_executed"
            else:
                update_data["status"] = "partially_signed"
    else:
        update_data["status"] = "rejected"
        update_data[f"{'lender' if is_lender else 'borrower'}_rejection_comments"] = signature_request.comments
    
    await db.documents.update_one(
        {"id": document_id},
        {"$set": update_data}
    )
    
    return {"message": f"Document {signature_request.action}ed successfully", "status": update_data.get("status")}

@api_router.get("/documents/transaction/{transaction_id}")
async def get_transaction_documents(transaction_id: str, current_user: dict = Depends(get_current_user)):
    """Get all documents for a transaction"""
    documents = await db.documents.find({"transaction_id": transaction_id}, {"_id": 0, "pdf_content": 0}).to_list(100)
    return documents

# Admin Transfer endpoints
class CollateralTransfer(BaseModel):
    collateral_id: str
    to_user_id: str
    to_entity_type: Literal['individual', 'institution', 'treasury']
    purpose: str

@api_router.post("/admin/transfer-collateral")
async def admin_transfer_collateral(transfer: CollateralTransfer, current_user: dict = Depends(get_current_user)):
    """Admin endpoint to transfer collateral and generate warehouse receipt"""
    
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get collateral
    collateral = await db.collateral.find_one({"id": transfer.collateral_id}, {"_id": 0})
    if not collateral:
        raise HTTPException(status_code=404, detail="Collateral not found")
    
    # Get parties
    from_user = await db.users.find_one({"id": collateral["owner_id"]}, {"_id": 0})
    to_user = await db.users.find_one({"id": transfer.to_user_id}, {"_id": 0})
    
    if not to_user:
        raise HTTPException(status_code=404, detail="Recipient user not found")
    
    # Generate warehouse receipt
    receipt_id = str(uuid.uuid4())
    transfer_data = {
        "receipt_id": receipt_id,
        "issue_date": datetime.now(timezone.utc).strftime('%Y-%m-%d'),
        "transfer_date": datetime.now(timezone.utc).strftime('%Y-%m-%d'),
        "from_party": from_user["full_name"],
        "from_org": from_user.get("organization", "N/A"),
        "to_party": to_user["full_name"],
        "to_org": to_user.get("organization", "N/A"),
        "to_entity_type": transfer.to_entity_type,
        "security_name": collateral["security_name"],
        "security_type": collateral["security_type"],
        "serial_number": collateral.get("serial_number", "N/A"),
        "quantity": collateral["quantity"],
        "unit_value": collateral["current_value"] / collateral["quantity"] if collateral["quantity"] > 0 else 0,
        "total_value": collateral["current_value"],
        "purpose": transfer.purpose
    }
    
    doc_generator = DocumentGenerator()
    pdf_content = doc_generator.generate_warehouse_receipt(transfer_data)
    
    # Store warehouse receipt
    receipt_doc = {
        "id": receipt_id,
        "type": "warehouse_receipt",
        "collateral_id": transfer.collateral_id,
        "from_user_id": collateral["owner_id"],
        "to_user_id": transfer.to_user_id,
        "to_entity_type": transfer.to_entity_type,
        "pdf_content": base64.b64encode(pdf_content).decode('utf-8'),
        "transfer_data": transfer_data,
        "status": "completed",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "created_by": current_user["user_id"]
    }
    
    await db.warehouse_receipts.insert_one(receipt_doc)
    
    # Update collateral ownership
    await db.collateral.update_one(
        {"id": transfer.collateral_id},
        {"$set": {
            "owner_id": transfer.to_user_id,
            "previous_owner_id": collateral["owner_id"],
            "transferred_at": datetime.now(timezone.utc).isoformat(),
            "transfer_receipt_id": receipt_id
        }}
    )
    
    # Send encrypted email notification
    try:
        await send_transfer_email(from_user["email"], to_user["email"], receipt_id, transfer_data, pdf_content)
    except Exception as e:
        logger.error(f"Failed to send transfer email: {e}")
    
    return {
        "message": "Collateral transferred successfully",
        "receipt_id": receipt_id,
        "warehouse_receipt_url": f"/api/warehouse-receipts/{receipt_id}/download"
    }

@api_router.get("/warehouse-receipts/{receipt_id}")
async def get_warehouse_receipt(receipt_id: str, current_user: dict = Depends(get_current_user)):
    """Get warehouse receipt details"""
    receipt = await db.warehouse_receipts.find_one({"id": receipt_id}, {"_id": 0})
    if not receipt:
        raise HTTPException(status_code=404, detail="Warehouse receipt not found")
    
    response = {k: v for k, v in receipt.items() if k != 'pdf_content'}
    return response

@api_router.get("/warehouse-receipts/{receipt_id}/download")
async def download_warehouse_receipt(receipt_id: str, current_user: dict = Depends(get_current_user)):
    """Download warehouse receipt PDF"""
    from fastapi.responses import Response
    
    receipt = await db.warehouse_receipts.find_one({"id": receipt_id}, {"_id": 0})
    if not receipt:
        raise HTTPException(status_code=404, detail="Warehouse receipt not found")
    
    pdf_content = base64.b64decode(receipt["pdf_content"])
    
    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=warehouse_receipt_{receipt_id}.pdf"
        }
    )

@api_router.get("/warehouse-receipts")
async def get_all_warehouse_receipts(current_user: dict = Depends(get_current_user)):
    """Get all warehouse receipts"""
    query = {}
    if current_user["role"] != "admin":
        query = {
            "$or": [
                {"from_user_id": current_user["user_id"]},
                {"to_user_id": current_user["user_id"]}
            ]
        }
    
    receipts = await db.warehouse_receipts.find(query, {"_id": 0, "pdf_content": 0}).to_list(100)
    return receipts

async def send_transfer_email(from_email: str, to_email: str, receipt_id: str, transfer_data: dict, pdf_content: bytes):
    """Send warehouse receipt via encrypted email"""
    
    if not SENDGRID_API_KEY or SENDGRID_API_KEY == 'your_sendgrid_key_here':
        logger.warning("SendGrid not configured, skipping email")
        return
    
    try:
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        
        message = Mail(
            from_email=SENDGRID_FROM_EMAIL,
            to_emails=[from_email, to_email],
            subject=f'Collateral Transfer - Warehouse Receipt {receipt_id}',
            html_content=f'''
            <h2>Collateral Transfer Completed</h2>
            <p>A collateral transfer has been executed with the following details:</p>
            <ul>
                <li><strong>From:</strong> {transfer_data['from_party']} ({transfer_data['from_org']})</li>
                <li><strong>To:</strong> {transfer_data['to_party']} ({transfer_data['to_org']})</li>
                <li><strong>Entity Type:</strong> {transfer_data['to_entity_type'].title()}</li>
                <li><strong>Security:</strong> {transfer_data['security_name']}</li>
                <li><strong>Total Collateral Value:</strong> ${transfer_data['total_value']:,.2f}</li>
            </ul>
            <p><strong>Purpose:</strong> {transfer_data['purpose']}</p>
            <p>The attached Warehouse Receipt acknowledges the transfer and assignment of the collateral assets.</p>
            <p>The Transferee should deploy this collateral on their books at the stated value.</p>
            '''
        )
        
        # Attach PDF
        encoded_file = base64.b64encode(pdf_content).decode()
        attachment = Attachment(
            FileContent(encoded_file),
            FileName(f'warehouse_receipt_{receipt_id}.pdf'),
            FileType('application/pdf'),
            Disposition('attachment')
        )
        message.attachment = attachment
        
        response = sg.send(message)
        logger.info(f"Transfer email sent successfully: {response.status_code}")
        
    except Exception as e:
        logger.error(f"Failed to send transfer email: {e}")
        raise

# Payment endpoints
@api_router.post("/payments/checkout/session")
async def create_checkout_session(payment_data: PaymentCreate, request: Request, current_user: dict = Depends(get_current_user)):
    """Create Stripe checkout session for transaction payment"""
    
    # Get transaction
    transaction = await db.transactions.find_one({"id": payment_data.transaction_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Initialize Stripe
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Create checkout session
    origin_url = request.headers.get("origin", host_url)
    success_url = f"{origin_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/transactions/{payment_data.transaction_id}"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(payment_data.amount),
        currency=payment_data.currency,
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "transaction_id": payment_data.transaction_id,
            "user_id": current_user["user_id"],
            "user_email": current_user["email"],
            "description": payment_data.description or f"Payment for transaction {payment_data.transaction_id}"
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    payment_id = str(uuid.uuid4())
    payment_doc = {
        "id": payment_id,
        "transaction_id": payment_data.transaction_id,
        "session_id": session.session_id,
        "amount": payment_data.amount,
        "currency": payment_data.currency,
        "status": "pending",
        "payment_status": "unpaid",
        "user_id": current_user["user_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.payment_transactions.insert_one(payment_doc)
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, current_user: dict = Depends(get_current_user)):
    """Get payment checkout status"""
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update payment record
    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {
            "status": status.status,
            "payment_status": status.payment_status,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return status

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events"""
    
    try:
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        # Update payment status
        if webhook_response.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {"$set": {
                    "status": "completed",
                    "payment_status": "paid",
                    "paid_at": datetime.now(timezone.utc).isoformat()
                }}
            )
        
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# Email helper function
async def send_document_email(lender_email: str, borrower_email: str, document_id: str, doc_type: str, pdf_content: bytes):
    """Send document via encrypted email"""
    
    if not SENDGRID_API_KEY or SENDGRID_API_KEY == 'your_sendgrid_key_here':
        logger.warning("SendGrid not configured, skipping email")
        return
    
    try:
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        
        message = Mail(
            from_email=SENDGRID_FROM_EMAIL,
            to_emails=[lender_email, borrower_email],
            subject=f'New {doc_type.upper()} Document for Signature - RepoFlow',
            html_content=f'''
            <h2>Document Ready for Signature</h2>
            <p>A new {doc_type.upper()} document has been generated and requires your signature.</p>
            <p><strong>Document ID:</strong> {document_id}</p>
            <p>Please log in to RepoFlow to review and sign the document.</p>
            <p>The document is attached to this email for your reference.</p>
            '''
        )
        
        # Attach PDF
        encoded_file = base64.b64encode(pdf_content).decode()
        attachment = Attachment(
            FileContent(encoded_file),
            FileName(f'{doc_type}_{document_id}.pdf'),
            FileType('application/pdf'),
            Disposition('attachment')
        )
        message.attachment = attachment
        
        response = sg.send(message)
        logger.info(f"Email sent successfully: {response.status_code}")
        
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
        raise

# Extended collateral with new instrument types
@api_router.get("/instrument-types")
async def get_instrument_types():
    """Get all available instrument types"""
    return {"instrument_types": INSTRUMENT_TYPES}

# Trading Marketplace Models
class TradeOrder(BaseModel):
    collateral_id: str
    order_type: Literal['buy', 'sell']
    price: float
    quantity: float
    discount_rate: Optional[float] = None

class TradeOrderResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    collateral_id: str
    seller_id: str
    buyer_id: Optional[str] = None
    order_type: str
    price: float
    quantity: float
    discount_rate: Optional[float] = None
    status: str
    created_at: str

class AccountBalance(BaseModel):
    total_collateral_value: float
    available_margin: float
    utilized_margin: float
    leverage_ratio: float
    outstanding_obligations: float
    net_position: float

# Marketplace endpoints
@api_router.post("/marketplace/orders", response_model=TradeOrderResponse)
async def create_trade_order(order: TradeOrder, current_user: dict = Depends(get_current_user)):
    """Create buy/sell order for collateral"""
    collateral = await db.collateral.find_one({"id": order.collateral_id}, {"_id": 0})
    if not collateral:
        raise HTTPException(status_code=404, detail="Exempt security not found")
    if order.order_type == "sell" and collateral["owner_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="You can only sell your own exempt securities")
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "collateral_id": order.collateral_id,
        "seller_id": current_user["user_id"] if order.order_type == "sell" else None,
        "buyer_id": current_user["user_id"] if order.order_type == "buy" else None,
        "order_type": order.order_type,
        "price": order.price,
        "quantity": order.quantity,
        "discount_rate": order.discount_rate,
        "status": "open",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.trade_orders.insert_one(order_doc)
    return TradeOrderResponse(**order_doc)

@api_router.get("/marketplace/orders")
async def get_trade_orders(current_user: dict = Depends(get_current_user)):
    """Get all marketplace orders"""
    orders = await db.trade_orders.find({"status": "open"}, {"_id": 0}).to_list(100)
    return orders

@api_router.post("/marketplace/orders/{order_id}/execute")
async def execute_trade(order_id: str, current_user: dict = Depends(get_current_user)):
    """Execute a trade order"""
    order = await db.trade_orders.find_one({"id": order_id}, {"_id": 0})
    if not order or order["status"] != "open":
        raise HTTPException(status_code=404, detail="Order not found or already executed")
    collateral = await db.collateral.find_one({"id": order["collateral_id"]}, {"_id": 0})
    if order["order_type"] == "sell":
        new_owner = current_user["user_id"]
        seller = order["seller_id"]
    else:
        new_owner = order["buyer_id"]
        seller = current_user["user_id"]
    await db.collateral.update_one(
        {"id": order["collateral_id"]},
        {"$set": {"owner_id": new_owner, "previous_owner_id": seller, "last_trade_price": order["price"], "last_trade_date": datetime.now(timezone.utc).isoformat()}}
    )
    await db.trade_orders.update_one({"id": order_id}, {"$set": {"status": "executed", "executed_at": datetime.now(timezone.utc).isoformat(), "executed_by": current_user["user_id"]}})
    trade_id = str(uuid.uuid4())
    trade_doc = {"id": trade_id, "order_id": order_id, "collateral_id": order["collateral_id"], "seller_id": seller, "buyer_id": new_owner, "price": order["price"], "quantity": order["quantity"], "discount_rate": order.get("discount_rate"), "executed_at": datetime.now(timezone.utc).isoformat()}
    await db.trades.insert_one(trade_doc)
    return {"message": "Trade executed successfully", "trade_id": trade_id}

@api_router.get("/account/balance", response_model=AccountBalance)
async def get_account_balance(current_user: dict = Depends(get_current_user)):
    """Get member account balance and margin info"""
    collaterals = await db.collateral.find({"owner_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    total_collateral_value = sum(c["current_value"] for c in collaterals)
    transactions = await db.transactions.find({"$or": [{"lender_id": current_user["user_id"]}, {"borrower_id": current_user["user_id"]}], "status": "active"}, {"_id": 0}).to_list(1000)
    outstanding_obligations = 0
    for txn in transactions:
        if txn["borrower_id"] == current_user["user_id"]:
            outstanding_obligations += txn["principal_amount"] + txn["total_interest"] + txn["total_fees"]
    utilized_margin = outstanding_obligations
    available_margin = total_collateral_value - utilized_margin
    leverage_ratio = (utilized_margin / total_collateral_value * 100) if total_collateral_value > 0 else 0
    net_position = total_collateral_value - outstanding_obligations
    return AccountBalance(total_collateral_value=round(total_collateral_value, 2), available_margin=round(available_margin, 2), utilized_margin=round(utilized_margin, 2), leverage_ratio=round(leverage_ratio, 2), outstanding_obligations=round(outstanding_obligations, 2), net_position=round(net_position, 2))

@api_router.get("/account/trades")
async def get_user_trades(current_user: dict = Depends(get_current_user)):
    """Get user's trade history"""
    trades = await db.trades.find({"$or": [{"seller_id": current_user["user_id"]}, {"buyer_id": current_user["user_id"]}]}, {"_id": 0}).to_list(100)
    return trades

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Trading Marketplace Models
class TradeOrder(BaseModel):
    collateral_id: str
    order_type: Literal['buy', 'sell']
    price: float
    quantity: float
    discount_rate: Optional[float] = None

class TradeOrderResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    collateral_id: str
    seller_id: str
    buyer_id: Optional[str] = None
    order_type: str
    price: float
    quantity: float
    discount_rate: Optional[float] = None
    status: str
    created_at: str

class AccountBalance(BaseModel):
    total_collateral_value: float
    available_margin: float
    utilized_margin: float
    leverage_ratio: float
    outstanding_obligations: float
    net_position: float

# Marketplace endpoints
@api_router.post("/marketplace/orders", response_model=TradeOrderResponse)
async def create_trade_order(order: TradeOrder, current_user: dict = Depends(get_current_user)):
    """Create buy/sell order for collateral"""
    
    collateral = await db.collateral.find_one({"id": order.collateral_id}, {"_id": 0})
    if not collateral:
        raise HTTPException(status_code=404, detail="Exempt security not found")
    
    if order.order_type == "sell" and collateral["owner_id"] != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="You can only sell your own exempt securities")
    
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "collateral_id": order.collateral_id,
        "seller_id": current_user["user_id"] if order.order_type == "sell" else None,
        "buyer_id": current_user["user_id"] if order.order_type == "buy" else None,
        "order_type": order.order_type,
        "price": order.price,
        "quantity": order.quantity,
        "discount_rate": order.discount_rate,
        "status": "open",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.trade_orders.insert_one(order_doc)
    return TradeOrderResponse(**order_doc)

@api_router.get("/marketplace/orders")
async def get_trade_orders(current_user: dict = Depends(get_current_user)):
    """Get all marketplace orders"""
    orders = await db.trade_orders.find({"status": "open"}, {"_id": 0}).to_list(100)
    return orders

@api_router.post("/marketplace/orders/{order_id}/execute")
async def execute_trade(order_id: str, current_user: dict = Depends(get_current_user)):
    """Execute a trade order"""
    
    order = await db.trade_orders.find_one({"id": order_id}, {"_id": 0})
    if not order or order["status"] != "open":
        raise HTTPException(status_code=404, detail="Order not found or already executed")
    
    # Transfer ownership
    collateral = await db.collateral.find_one({"id": order["collateral_id"]}, {"_id": 0})
    
    if order["order_type"] == "sell":
        # Buyer executes sell order
        new_owner = current_user["user_id"]
        seller = order["seller_id"]
    else:
        # Seller executes buy order
        new_owner = order["buyer_id"]
        seller = current_user["user_id"]
    
    # Update collateral ownership
    await db.collateral.update_one(
        {"id": order["collateral_id"]},
        {"$set": {
            "owner_id": new_owner,
            "previous_owner_id": seller,
            "last_trade_price": order["price"],
            "last_trade_date": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    # Update order status
    await db.trade_orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "executed",
            "executed_at": datetime.now(timezone.utc).isoformat(),
            "executed_by": current_user["user_id"]
        }}
    )
    
    # Record trade
    trade_id = str(uuid.uuid4())
    trade_doc = {
        "id": trade_id,
        "order_id": order_id,
        "collateral_id": order["collateral_id"],
        "seller_id": seller,
        "buyer_id": new_owner,
        "price": order["price"],
        "quantity": order["quantity"],
        "discount_rate": order.get("discount_rate"),
        "executed_at": datetime.now(timezone.utc).isoformat()
    }
    await db.trades.insert_one(trade_doc)
    
    return {"message": "Trade executed successfully", "trade_id": trade_id}

@api_router.get("/account/balance", response_model=AccountBalance)
async def get_account_balance(current_user: dict = Depends(get_current_user)):
    """Get member account balance and margin info"""
    
    # Get all collateral owned
    collaterals = await db.collateral.find({"owner_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    total_collateral_value = sum(c["current_value"] for c in collaterals)
    
    # Get outstanding obligations
    transactions = await db.transactions.find({
        "$or": [
            {"lender_id": current_user["user_id"]},
            {"borrower_id": current_user["user_id"]}
        ],
        "status": "active"
    }, {"_id": 0}).to_list(1000)
    
    outstanding_obligations = 0
    for txn in transactions:
        if txn["borrower_id"] == current_user["user_id"]:
            outstanding_obligations += txn["principal_amount"] + txn["total_interest"] + txn["total_fees"]
    
    # Calculate margin
    utilized_margin = outstanding_obligations
    available_margin = total_collateral_value - utilized_margin
    leverage_ratio = (utilized_margin / total_collateral_value * 100) if total_collateral_value > 0 else 0
    net_position = total_collateral_value - outstanding_obligations
    
    return AccountBalance(
        total_collateral_value=round(total_collateral_value, 2),
        available_margin=round(available_margin, 2),
        utilized_margin=round(utilized_margin, 2),
        leverage_ratio=round(leverage_ratio, 2),
        outstanding_obligations=round(outstanding_obligations, 2),
        net_position=round(net_position, 2)
    )

@api_router.get("/account/trades")
async def get_user_trades(current_user: dict = Depends(get_current_user)):
    """Get user's trade history"""
    trades = await db.trades.find({
        "$or": [
            {"seller_id": current_user["user_id"]},
            {"buyer_id": current_user["user_id"]}
        ]
    }, {"_id": 0}).to_list(100)
    return trades

