from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from datetime import datetime
from io import BytesIO
import os

class DocumentGenerator:
    """Generate legal documents for repo and securities lending transactions"""
    
    @staticmethod
    def generate_gmra(transaction_data: dict, lender_data: dict, borrower_data: dict) -> bytes:
        """Generate Global Master Repurchase Agreement (GMRA)"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.75*inch, bottomMargin=0.75*inch)
        styles = getSampleStyleSheet()
        story = []
        
        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=16,
            textColor=colors.HexColor('#1a1a1a'),
            spaceAfter=30,
            alignment=1  # Center
        )
        story.append(Paragraph('GLOBAL MASTER REPURCHASE AGREEMENT', title_style))
        story.append(Paragraph(f'Agreement ID: {transaction_data["id"]}', styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        
        # Parties
        story.append(Paragraph('<b>BETWEEN:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        party_data = [
            ['Seller (Borrower):', borrower_data['full_name']],
            ['Organization:', borrower_data.get('organization', 'N/A')],
            ['Email:', borrower_data['email']],
            ['', ''],
            ['Buyer (Lender):', lender_data['full_name']],
            ['Organization:', lender_data.get('organization', 'N/A')],
            ['Email:', lender_data['email']]
        ]
        
        party_table = Table(party_data, colWidths=[2*inch, 4*inch])
        party_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ]))
        story.append(party_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Transaction Terms
        story.append(Paragraph('<b>TRANSACTION TERMS:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        terms_data = [
            ['Transaction Type:', 'Repurchase Agreement (Repo)'],
            ['Purchase Price:', f"${transaction_data['principal_amount']:,.2f} {transaction_data.get('currency', 'USD')}"],
            ['Repo Rate:', f"{transaction_data['interest_rate']}% per annum"],
            ['Fee Rate:', f"{transaction_data['fee_rate']}% per annum"],
            ['Purchase Date:', transaction_data['start_date']],
            ['Repurchase Date:', transaction_data['end_date']],
            ['Total Interest:', f"${transaction_data['total_interest']:,.2f}"],
            ['Total Fees:', f"${transaction_data['total_fees']:,.2f}"],
            ['Repurchase Price:', f"${transaction_data['principal_amount'] + transaction_data['total_interest'] + transaction_data['total_fees']:,.2f}"]
        ]
        
        terms_table = Table(terms_data, colWidths=[2*inch, 4*inch])
        terms_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(terms_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Standard Clauses
        story.append(Paragraph('<b>STANDARD TERMS AND CONDITIONS:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        clauses = [
            "<b>1. Applicability:</b> This Agreement constitutes a master agreement governing all Transactions between the parties.",
            "<b>2. Margin Maintenance:</b> The parties agree to margin maintenance provisions as customary in the market.",
            "<b>3. Income Payments:</b> The Seller shall transfer to the Buyer income payments received on Securities.",
            "<b>4. Substitution:</b> The Seller may substitute Securities subject to Buyer's consent.",
            "<b>5. Events of Default:</b> Standard market events of default apply including failure to pay and insolvency.",
            "<b>6. Buy-in:</b> If Seller fails to repurchase, Buyer may buy in equivalent Securities.",
            "<b>7. Governing Law:</b> This Agreement shall be governed by the laws of the relevant jurisdiction.",
            "<b>8. Termination:</b> Either party may terminate upon breach or default by the other party."
        ]
        
        for clause in clauses:
            story.append(Paragraph(clause, styles['Normal']))
            story.append(Spacer(1, 0.1*inch))
        
        story.append(Spacer(1, 0.3*inch))
        
        # Signatures
        story.append(Paragraph('<b>SIGNATURES:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.2*inch))
        
        sig_data = [
            ['SELLER (BORROWER)', 'BUYER (LENDER)'],
            ['', ''],
            ['_' * 30, '_' * 30],
            [borrower_data['full_name'], lender_data['full_name']],
            ['', ''],
            ['Date: _________________', 'Date: _________________']
        ]
        
        sig_table = Table(sig_data, colWidths=[3*inch, 3*inch])
        sig_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 10),
            ('FONT', (0, 1), (-1, -1), 'Helvetica', 10),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(sig_table)
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
    
    @staticmethod
    def generate_gmsla(transaction_data: dict, lender_data: dict, borrower_data: dict, collateral_data: dict) -> bytes:
        """Generate Global Master Securities Lending Agreement (GMSLA)"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.75*inch, bottomMargin=0.75*inch)
        styles = getSampleStyleSheet()
        story = []
        
        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=16,
            textColor=colors.HexColor('#1a1a1a'),
            spaceAfter=30,
            alignment=1
        )
        story.append(Paragraph('GLOBAL MASTER SECURITIES LENDING AGREEMENT', title_style))
        story.append(Paragraph(f'Agreement ID: {transaction_data["id"]}', styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        
        # Parties
        story.append(Paragraph('<b>BETWEEN:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        party_data = [
            ['Lender:', lender_data['full_name']],
            ['Organization:', lender_data.get('organization', 'N/A')],
            ['Email:', lender_data['email']],
            ['', ''],
            ['Borrower:', borrower_data['full_name']],
            ['Organization:', borrower_data.get('organization', 'N/A')],
            ['Email:', borrower_data['email']]
        ]
        
        party_table = Table(party_data, colWidths=[2*inch, 4*inch])
        party_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ]))
        story.append(party_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Securities Details
        story.append(Paragraph('<b>LOANED SECURITIES:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        securities_data = [
            ['Security Name:', collateral_data['security_name']],
            ['Security Type:', collateral_data['security_type']],
            ['Quantity:', str(collateral_data['quantity'])],
            ['Market Value:', f"${collateral_data['current_value']:,.2f}"],
            ['ISIN:', collateral_data.get('isin', 'N/A')]
        ]
        
        sec_table = Table(securities_data, colWidths=[2*inch, 4*inch])
        sec_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ]))
        story.append(sec_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Loan Terms
        story.append(Paragraph('<b>LOAN TERMS:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        loan_data = [
            ['Loan Fee:', f"{transaction_data['fee_rate']}% per annum"],
            ['Loan Start Date:', transaction_data['start_date']],
            ['Loan End Date:', transaction_data['end_date']],
            ['Total Fees:', f"${transaction_data['total_fees']:,.2f}"],
            ['Collateral Value:', f"${transaction_data['principal_amount']:,.2f}"]
        ]
        
        loan_table = Table(loan_data, colWidths=[2*inch, 4*inch])
        loan_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ]))
        story.append(loan_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Standard Terms
        story.append(Paragraph('<b>STANDARD TERMS:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        terms = [
            "<b>1. Delivery:</b> Lender shall deliver Securities to Borrower on the Loan Date.",
            "<b>2. Collateral:</b> Borrower shall provide collateral as agreed between parties.",
            "<b>3. Manufactured Payments:</b> Borrower shall pay Lender amounts equal to distributions on Securities.",
            "<b>4. Termination:</b> Either party may terminate the loan with appropriate notice.",
            "<b>5. Events of Default:</b> Standard market events of default apply.",
            "<b>6. Governing Law:</b> This Agreement is governed by applicable securities lending regulations."
        ]
        
        for term in terms:
            story.append(Paragraph(term, styles['Normal']))
            story.append(Spacer(1, 0.1*inch))
        
        story.append(Spacer(1, 0.3*inch))
        
        # Signatures
        story.append(Paragraph('<b>SIGNATURES:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.2*inch))
        
        sig_data = [
            ['LENDER', 'BORROWER'],
            ['', ''],
            ['_' * 30, '_' * 30],
            [lender_data['full_name'], borrower_data['full_name']],
            ['', ''],
            ['Date: _________________', 'Date: _________________']
        ]
        
        sig_table = Table(sig_data, colWidths=[3*inch, 3*inch])
        sig_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 10),
            ('FONT', (0, 1), (-1, -1), 'Helvetica', 10),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ]))
        story.append(sig_table)
        
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
    
    @staticmethod
    def generate_guarantee(guarantee_data: dict) -> bytes:
        """Generate Guarantee document"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        title_style = ParagraphStyle('CustomTitle', parent=styles['Heading1'], fontSize=16, alignment=1)
        story.append(Paragraph('GUARANTEE AGREEMENT', title_style))
        story.append(Spacer(1, 0.5*inch))
        
        content = f"""
        <b>Guarantee ID:</b> {guarantee_data.get('id', 'N/A')}<br/><br/>
        
        This Guarantee is issued by <b>{guarantee_data.get('guarantor', 'Guarantor')}</b> ("Guarantor")
        in favor of <b>{guarantee_data.get('beneficiary', 'Beneficiary')}</b> ("Beneficiary").<br/><br/>
        
        <b>Amount Guaranteed:</b> ${guarantee_data.get('amount', 0):,.2f}<br/>
        <b>Valid Until:</b> {guarantee_data.get('expiry_date', 'N/A')}<br/><br/>
        
        The Guarantor unconditionally and irrevocably guarantees payment of all obligations
        under the underlying transaction. This Guarantee is payable on first demand without proof or conditions.
        """
        
        story.append(Paragraph(content, styles['Normal']))
        story.append(Spacer(1, 0.5*inch))
        
        story.append(Paragraph('<b>Guarantor Signature:</b>', styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        story.append(Paragraph('_' * 50, styles['Normal']))
        
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
    
    @staticmethod
    def generate_bill_of_exchange(bill_data: dict) -> bytes:
        """Generate Bill of Exchange"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        title_style = ParagraphStyle('CustomTitle', parent=styles['Heading1'], fontSize=16, alignment=1)
        story.append(Paragraph('BILL OF EXCHANGE', title_style))
        story.append(Spacer(1, 0.5*inch))
        
        content = f"""
        <b>Bill Number:</b> {bill_data.get('id', 'N/A')}<br/>
        <b>Date:</b> {bill_data.get('issue_date', datetime.now().strftime('%Y-%m-%d'))}<br/>
        <b>Place of Issue:</b> {bill_data.get('place', 'N/A')}<br/><br/>
        
        On <b>{bill_data.get('maturity_date', 'N/A')}</b>, pay to the order of
        <b>{bill_data.get('payee', 'Payee')}</b> the sum of <b>${bill_data.get('amount', 0):,.2f}</b>.<br/><br/>
        
        <b>Drawer:</b> {bill_data.get('drawer', 'Drawer')}<br/>
        <b>Drawee:</b> {bill_data.get('drawee', 'Drawee')}<br/>
        """
        
        story.append(Paragraph(content, styles['Normal']))
        story.append(Spacer(1, 0.5*inch))
        
        story.append(Paragraph('<b>Drawer Signature:</b>', styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        story.append(Paragraph('_' * 50, styles['Normal']))
        
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
    
    @staticmethod
    def generate_warehouse_receipt(transfer_data: dict) -> bytes:
        """Generate Warehouse Receipt for Collateral Transfer"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.75*inch, bottomMargin=0.75*inch)
        styles = getSampleStyleSheet()
        story = []
        
        title_style = ParagraphStyle('CustomTitle', parent=styles['Heading1'], fontSize=16, alignment=1)
        story.append(Paragraph('WAREHOUSE RECEIPT', title_style))
        story.append(Paragraph('COLLATERAL TRANSFER & ASSIGNMENT ACKNOWLEDGMENT', styles['Normal']))
        story.append(Spacer(1, 0.5*inch))
        
        # Receipt Details
        receipt_data = [
            ['Receipt Number:', transfer_data.get('receipt_id', 'N/A')],
            ['Issue Date:', transfer_data.get('issue_date', datetime.now().strftime('%Y-%m-%d'))],
            ['Transfer Date:', transfer_data.get('transfer_date', datetime.now().strftime('%Y-%m-%d'))],
            ['', '']
        ]
        
        receipt_table = Table(receipt_data, colWidths=[2*inch, 4*inch])
        receipt_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
        ]))
        story.append(receipt_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Parties
        story.append(Paragraph('<b>PARTIES TO TRANSFER:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        parties_data = [
            ['Transferor (From):', transfer_data.get('from_party', 'N/A')],
            ['Organization:', transfer_data.get('from_org', 'N/A')],
            ['', ''],
            ['Transferee (To):', transfer_data.get('to_party', 'N/A')],
            ['Organization:', transfer_data.get('to_org', 'N/A')],
            ['Entity Type:', transfer_data.get('to_entity_type', 'Individual/Institution/Treasury')]
        ]
        
        parties_table = Table(parties_data, colWidths=[2*inch, 4*inch])
        parties_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ]))
        story.append(parties_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Collateral Details
        story.append(Paragraph('<b>COLLATERAL ASSETS TRANSFERRED:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        collateral_data = [
            ['Security Name:', transfer_data.get('security_name', 'N/A')],
            ['Security Type:', transfer_data.get('security_type', 'N/A')],
            ['Serial Number:', transfer_data.get('serial_number', 'N/A')],
            ['Quantity:', str(transfer_data.get('quantity', 0))],
            ['Unit Value:', f\"${transfer_data.get('unit_value', 0):,.2f}\"],
            ['Total Collateral Value:', f\"${transfer_data.get('total_value', 0):,.2f}\"]
        ]
        
        collateral_table = Table(collateral_data, colWidths=[2.5*inch, 3.5*inch])
        collateral_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('FONT', (1, -1), (1, -1), 'Helvetica-Bold', 12),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
            ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e8f5e9')),
        ]))
        story.append(collateral_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Transfer Terms
        story.append(Paragraph('<b>TRANSFER & ASSIGNMENT TERMS:</b>', styles['Heading2']))
        story.append(Spacer(1, 0.1*inch))
        
        terms = [
            \"<b>1. Transfer of Title:</b> The Transferor hereby transfers full legal and beneficial title of the above collateral assets to the Transferee.\",
            \"<b>2. Assignment of Rights:</b> All rights, interests, and benefits in the collateral are hereby assigned to the Transferee.\",
            \"<b>3. Deployment on Books:</b> The Transferee shall record this collateral on their books at the stated Total Collateral Value.\",
            \"<b>4. Warehouse Acknowledgment:</b> This receipt acknowledges the physical or book-entry transfer of the collateral assets.\",
            \"<b>5. Counterparty Obligations:</b> The Transferee accepts the collateral subject to all terms of the underlying transaction.\",
            f\"<b>6. Purpose:</b> {transfer_data.get('purpose', 'Collateral for repo transaction or securities lending arrangement')}\",
            \"<b>7. Governing Law:</b> This transfer is governed by applicable securities transfer regulations.\"\n        ]\n        \n        for term in terms:\n            story.append(Paragraph(term, styles['Normal']))\n            story.append(Spacer(1, 0.1*inch))\n        \n        story.append(Spacer(1, 0.3*inch))\n        \n        # Acknowledgment\n        story.append(Paragraph('<b>ACKNOWLEDGMENT OF RECEIPT:</b>', styles['Heading2']))\n        story.append(Spacer(1, 0.1*inch))\n        \n        ack_text = f\"\"\"\n        The undersigned Transferee hereby acknowledges receipt of the above-described collateral assets \n        with a total value of <b>${transfer_data.get('total_value', 0):,.2f}</b> and confirms that these assets \n        have been deployed on Transferee's books as of the Transfer Date above.\n        \"\"\"\n        story.append(Paragraph(ack_text, styles['Normal']))\n        story.append(Spacer(1, 0.3*inch))\n        \n        # Signatures\n        sig_data = [\n            ['TRANSFEROR', 'TRANSFEREE'],\n            ['', ''],\n            ['_' * 30, '_' * 30],\n            [transfer_data.get('from_party', 'Transferor'), transfer_data.get('to_party', 'Transferee')],\n            ['', ''],\n            ['Date: _________________', 'Date: _________________']\n        ]\n        \n        sig_table = Table(sig_data, colWidths=[3*inch, 3*inch])\n        sig_table.setStyle(TableStyle([\n            ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 10),\n            ('FONT', (0, 1), (-1, -1), 'Helvetica', 10),\n            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),\n        ]))\n        story.append(sig_table)\n        \n        doc.build(story)\n        buffer.seek(0)\n        return buffer.getvalue()
    
    @staticmethod
    def generate_standby_lc(lc_data: dict) -> bytes:
        """Generate Standby Letter of Credit"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        title_style = ParagraphStyle('CustomTitle', parent=styles['Heading1'], fontSize=16, alignment=1)
        story.append(Paragraph('STANDBY LETTER OF CREDIT', title_style))
        story.append(Spacer(1, 0.5*inch))
        
        content = f"""
        <b>L/C Number:</b> {lc_data.get('id', 'N/A')}<br/>
        <b>Issue Date:</b> {lc_data.get('issue_date', datetime.now().strftime('%Y-%m-%d'))}<br/>
        <b>Issuing Bank:</b> {lc_data.get('issuing_bank', 'Bank Name')}<br/><br/>
        
        We hereby establish our irrevocable Standby Letter of Credit in favor of
        <b>{lc_data.get('beneficiary', 'Beneficiary')}</b> for an amount not exceeding
        <b>${lc_data.get('amount', 0):,.2f}</b>.<br/><br/>
        
        <b>Applicant:</b> {lc_data.get('applicant', 'Applicant')}<br/>
        <b>Expiry Date:</b> {lc_data.get('expiry_date', 'N/A')}<br/><br/>
        
        This Letter of Credit is available by your draft at sight accompanied by your signed
        statement certifying that the Applicant has failed to perform obligations under the
        underlying agreement.
        """
        
        story.append(Paragraph(content, styles['Normal']))
        story.append(Spacer(1, 0.5*inch))
        
        story.append(Paragraph('<b>Authorized Signatory:</b>', styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        story.append(Paragraph('_' * 50, styles['Normal']))
        
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()
