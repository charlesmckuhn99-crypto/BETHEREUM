import React from 'react';
import { ArrowLeft, DollarSign, Percent, TrendingUp, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function FeeStructure() {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto" data-testid="fee-structure-page">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/')} className="text-zinc-400 hover:text-zinc-200">
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Fee Structure & Pricing
          </h1>
          <p className="text-zinc-500 mt-1">RepoFlow Repository Trust - Transparent Pricing for Exempt Securities Lending</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Repository Trust Fees */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-md bg-blue-500/20">
              <DollarSign size={24} className="text-blue-500" />
            </div>
            <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
              Securities Lending Fees
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <div className="flex items-center gap-2 mb-2">
                <Percent size={18} className="text-emerald-500" />
                <h3 className="font-semibold text-zinc-200">Standard Securities Loan Rate</h3>
              </div>
              <div className="text-3xl font-mono font-bold text-emerald-500 mb-1">0.50% - 3.50%</div>
              <p className="text-sm text-zinc-500">Per annum, based on collateral type and term</p>
              <ul className="mt-3 space-y-1 text-sm text-zinc-400">
                <li>• Treasuries: 0.50% - 1.00%</li>
                <li>• Corporate Bonds: 1.00% - 2.00%</li>
                <li>• Equities: 1.50% - 2.50%</li>
                <li>• Private Placements: 2.00% - 3.50%</li>
              </ul>
            </div>

            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <div className="flex items-center gap-2 mb-2">
                <Percent size={18} className="text-blue-500" />
                <h3 className="font-semibold text-zinc-200">Repo Transaction Rate</h3>
              </div>
              <div className="text-3xl font-mono font-bold text-blue-500 mb-1">0.25% - 2.00%</div>
              <p className="text-sm text-zinc-500">Per annum, market-based pricing</p>
              <ul className="mt-3 space-y-1 text-sm text-zinc-400">
                <li>• Overnight Repo: 0.25% - 0.75%</li>
                <li>• Term Repo (7-30 days): 0.50% - 1.25%</li>
                <li>• Extended Term (>30 days): 1.00% - 2.00%</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Transaction Fees */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-md bg-purple-500/20">
              <Clock size={24} className="text-purple-500" />
            </div>
            <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
              Transaction & Processing Fees
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Origination Fee</h3>
              <div className="text-2xl font-mono font-bold text-purple-500 mb-1">0.10% - 0.25%</div>
              <p className="text-sm text-zinc-500">One-time fee on transaction initiation</p>
            </div>

            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Document Generation</h3>
              <div className="text-2xl font-mono font-bold text-purple-500 mb-1">$25 - $100</div>
              <p className="text-sm text-zinc-500">Per legal document (GMRA, GMSLA, etc.)</p>
            </div>

            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Wire Transfer Fee</h3>
              <div className="text-2xl font-mono font-bold text-purple-500 mb-1">$15 - $45</div>
              <p className="text-sm text-zinc-500">Per FedWire/ACH transmission</p>
            </div>
          </div>
        </div>

        {/* Marketplace Fees */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-md bg-amber-500/20">
              <TrendingUp size={24} className="text-amber-500" />
            </div>
            <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
              Trading Marketplace Fees
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Buy/Sell Commission</h3>
              <div className="text-2xl font-mono font-bold text-amber-500 mb-1">0.50% - 1.00%</div>
              <p className="text-sm text-zinc-500">Per executed trade, split between parties</p>
              <ul className="mt-3 space-y-1 text-sm text-zinc-400">
                <li>• Buyer pays: 0.25% - 0.50%</li>
                <li>• Seller pays: 0.25% - 0.50%</li>
              </ul>
            </div>

            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Discount Trading Fee</h3>
              <div className="text-2xl font-mono font-bold text-amber-500 mb-1">0.15% - 0.35%</div>
              <p className="text-sm text-zinc-500">Applied when discount rate exceeds 5%</p>
            </div>
          </div>
        </div>

        {/* Wire Transfer & Routing Fees */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Secure Transmission & Routing Services
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-md bg-zinc-900/50">
              <div>
                <div className="font-semibold text-zinc-200">FedWire Transfer (Domestic)</div>
                <div className="text-sm text-zinc-500">Same-day settlement, Point A to Point B routing</div>
              </div>
              <div className="text-xl font-mono font-bold text-emerald-500">$25/transfer</div>
            </div>
            <div className="flex justify-between items-center p-3 rounded-md bg-zinc-900/50">
              <div>
                <div className="font-semibold text-zinc-200">ACH Transfer (Batch Processing)</div>
                <div className="text-sm text-zinc-500">Next-day settlement, lower cost option</div>
              </div>
              <div className="text-xl font-mono font-bold text-emerald-500">$5/transfer</div>
            </div>
            <div className="flex justify-between items-center p-3 rounded-md bg-zinc-900/50">
              <div>
                <div className="font-semibold text-zinc-200">Encrypted Email Transmission</div>
                <div className="text-sm text-zinc-500">Secure document delivery with PDF attachment</div>
              </div>
              <div className="text-xl font-mono font-bold text-emerald-500">$10/transmission</div>
            </div>
            <div className="flex justify-between items-center p-3 rounded-md bg-zinc-900/50">
              <div>
                <div className="font-semibold text-zinc-200">International Wire (SWIFT)</div>
                <div className="text-sm text-zinc-500">Global routing with correspondent bank network</div>
              </div>
              <div className="text-xl font-mono font-bold text-emerald-500">$45/transfer</div>
            </div>
          </div>
        </div>

        {/* Account Maintenance */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Account Maintenance & Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Basic Account</h3>
              <div className="text-2xl font-mono font-bold text-blue-500 mb-1">FREE</div>
              <p className="text-sm text-zinc-500">No monthly fees, transaction fees apply</p>
            </div>

            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Professional Account</h3>
              <div className="text-2xl font-mono font-bold text-blue-500 mb-1">$99/mo</div>
              <p className="text-sm text-zinc-500">Reduced fees, priority routing</p>
            </div>

            <div className="p-4 rounded-md bg-zinc-900/50 border border-zinc-800">
              <h3 className="font-semibold text-zinc-200 mb-2">Institutional Account</h3>
              <div className="text-2xl font-mono font-bold text-blue-500 mb-1">Custom</div>
              <p className="text-sm text-zinc-500">Volume-based pricing, dedicated support</p>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="p-6 rounded-md border border-amber-500/30 bg-amber-500/5">
          <h3 className="font-semibold text-amber-400 mb-3">Important Fee Disclosures</h3>
          <ul className="space-y-2 text-sm text-zinc-300">
            <li>• All fees subject to change with 30 days' notice to account holders</li>
            <li>• Volume discounts available for institutional clients (contact support)</li>
            <li>• Federal Reserve member bank routing may incur additional correspondent fees</li>
            <li>• Currency conversion fees apply for international transactions (1.5% - 2.5%)</li>
            <li>• Early termination of term transactions may incur breakage costs</li>
            <li>• All fees are deducted from transaction proceeds or account balance</li>
          </ul>
        </div>

        {/* Disclaimer */}
        <div className="p-6 rounded-md border border-rose-500/30 bg-rose-500/5">
          <p className="text-xs text-zinc-400 leading-relaxed">
            <strong className="text-rose-400">Fee Disclaimer:</strong> Fees shown are indicative and may vary based on 
            transaction size, term, counterparty credit, and market conditions. RepoFlow Repository Trust reserves the right 
            to adjust fees based on regulatory requirements and operational costs. Additional third-party fees (bank charges, 
            custodian fees, legal costs) are the responsibility of the account holder and not included in the above pricing.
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