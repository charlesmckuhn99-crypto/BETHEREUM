from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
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
    isin: Optional[str] = None

class CollateralResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    owner_id: str
    security_type: str
    security_name: str
    quantity: float
    current_value: float
    isin: Optional[str] = None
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
        "isin": collateral_data.isin,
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