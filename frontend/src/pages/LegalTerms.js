import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function LegalTerms() {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto" data-testid="legal-terms-page">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/')} className="text-zinc-400 hover:text-zinc-200">
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
          Legal Terms & Disclosures
        </h1>
      </div>

      <div className="space-y-6">
        {/* Repository Trust Notice */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4 text-blue-500" style={{ fontFamily: 'Manrope' }}>
            RepoFlow Repository Trust
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p>
              All transactions facilitated through this platform are executed out of the <strong>RepoFlow Repository Trust</strong> ("the Trust"). 
              The Trust operates as a global repository and credit facility that lends exempt securities for a fee to qualified participants.
            </p>
            <p>
              By accessing and using this platform, you acknowledge that you are entering into private placement transactions with 
              SEC exemptions, notice of tender offering provisions, and exempt security registrations as applicable under federal securities law.
            </p>
          </div>
        </div>

        {/* Risk Disclosure */}
        <div className="p-6 rounded-md border border-rose-500/30" style={{ backgroundColor: '#121214' }}>
          <h2 className="text-2xl font-semibold mb-4 text-rose-500" style={{ fontFamily: 'Manrope' }}>
            ⚠️ Risk Disclosure
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p className="font-semibold text-rose-400">
              IMPORTANT: ALL TRANSACTIONS ARE SUBJECT TO FINANCIAL RISK AND POTENTIAL LOSS OF CAPITAL.
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Exempt securities transactions carry inherent market, credit, and liquidity risks</li>
              <li>Principal amounts, collateral values, and returns are not guaranteed</li>
              <li>Market fluctuations may result in margin calls or forced liquidation</li>
              <li>Counterparty default risk exists in all bilateral transactions</li>
              <li>No government insurance or deposit protection applies to these transactions</li>
            </ul>
            <p className="font-semibold text-rose-400 mt-4">
              YOU MAY LOSE SOME OR ALL OF YOUR INVESTED CAPITAL. ONLY INVEST FUNDS YOU CAN AFFORD TO LOSE.
            </p>
          </div>
        </div>

        {/* Liability Waiver */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Limitation of Liability & Waiver
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p>
              <strong>RepoFlow Repository Trust, its trustees, operators, and affiliates</strong> (collectively "RepoFlow") 
              SHALL NOT BE SUBJECT TO OR LIABLE FOR:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Any losses, damages, or claims arising from transactions facilitated through the platform</li>
              <li>Counterparty defaults, payment failures, or non-performance of obligations</li>
              <li>Market losses, valuation changes, or fluctuations in exempt security prices</li>
              <li>System downtime, technical failures, or data transmission errors</li>
              <li>Unauthorized access, fraud, or security breaches by third parties</li>
            </ul>
            <p className="font-semibold mt-4">
              BY USING THIS PLATFORM, EACH PARTY AND COUNTERPARTY IRREVOCABLY WAIVES ITS RIGHTS TO SEEK DAMAGES, 
              RESTITUTION, OR ANY LEGAL ACTION AGAINST REPOFLOW FOR THE ABOVE MATTERS.
            </p>
            <p>
              This waiver applies to the fullest extent permitted by law and survives termination of your account or any transaction.
            </p>
          </div>
        </div>

        {/* Priority Security Interest */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Priority Security Interest
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p>
              <strong>BORROWER GRANT OF SECURITY INTEREST:</strong> By entering into any borrowing transaction as a Borrower, 
              you hereby grant to the Issuer (RepoFlow Repository Trust) a first-priority perfected security interest in:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>All collateral pledged or transferred pursuant to any transaction</li>
              <li>All proceeds, products, and distributions from such collateral</li>
              <li>All rights to substitute or add collateral</li>
              <li>All accounts, securities entitlements, and financial assets held in your account</li>
            </ul>
            <p className="font-semibold mt-4">
              This security interest secures all of your obligations to RepoFlow and may be exercised upon any event of default, 
              including failure to maintain required margin, payment default, or breach of terms.
            </p>
          </div>
        </div>

        {/* Private Placement Notice */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Private Placement & SEC Exemption
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p>
              <strong>EXEMPT SECURITIES NOTICE:</strong> All securities and instruments facilitated through this platform are 
              <strong> exempt securities</strong> offered pursuant to private placement exemptions under the Securities Act of 1933, as amended.
            </p>
            <p>
              These offerings may be exempt under:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Regulation D (Rule 506(b) or 506(c))</li>
              <li>Section 4(a)(2) private placement exemption</li>
              <li>Regulation S (offshore transactions)</li>
              <li>Section 3(a)(9) securities exchange exemption</li>
            </ul>
            <p className="font-semibold mt-4">
              THESE SECURITIES HAVE NOT BEEN REGISTERED WITH THE SEC OR ANY STATE SECURITIES AUTHORITY.
            </p>
            <p>
              They are subject to transfer restrictions and may not be resold except in accordance with federal securities laws. 
              You must be an accredited investor or qualified institutional buyer to participate in certain transactions.
            </p>
          </div>
        </div>

        {/* Tender Offering Notice */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Notice of Tender Offering
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p>
              When applicable, tender offerings through this platform comply with applicable tender offer rules or qualify for exemptions. 
              Participants will be provided with all material information required for informed decision-making.
            </p>
            <p>
              RepoFlow acts solely as a facilitating platform and does not provide investment advice, recommendations, or endorsements 
              of any security or transaction. Consult your legal, tax, and financial advisors before participating.
            </p>
          </div>
        </div>

        {/* Acknowledgment */}
        <div className="p-6 rounded-md border border-blue-500/30" style={{ backgroundColor: '#121214' }}>
          <h2 className="text-2xl font-semibold mb-4 text-blue-500" style={{ fontFamily: 'Manrope' }}>
            Your Acknowledgment
          </h2>
          <div className="space-y-3 text-zinc-300 text-sm leading-relaxed">
            <p className="font-semibold">
              By continuing to use this platform, you acknowledge and agree that:
            </p>
            <ol className="list-decimal list-inside space-y-2 ml-4">
              <li>You have read, understood, and agree to be bound by these terms and disclosures</li>
              <li>You understand the risks involved in exempt securities transactions</li>
              <li>You waive any claims against RepoFlow as set forth herein</li>
              <li>You grant the priority security interest described above if acting as a Borrower</li>
              <li>You are legally authorized to enter into these transactions in your jurisdiction</li>
              <li>You will comply with all applicable securities laws and regulations</li>
            </ol>
            <p className="mt-4 text-blue-400 font-semibold">
              If you do not agree to these terms, you must immediately cease using this platform.
            </p>
          </div>
        </div>

        {/* Contact Information */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Questions?
          </h2>
          <p className="text-zinc-300 text-sm">
            For questions about these terms or the RepoFlow Repository Trust, please contact your account representative 
            or legal counsel. These terms are governed by the laws of [Jurisdiction] and subject to binding arbitration.
          </p>
        </div>
      </div>

      <div className="mt-8 pb-8">
        <Button onClick={() => navigate('/')} className="bg-blue-500 hover:bg-blue-600">
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
}