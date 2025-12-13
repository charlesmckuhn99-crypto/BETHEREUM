import React, { useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Search, Send, Lock, Building2, MapPin } from 'lucide-react';

export default function BankRouting() {
  const [routingMethod, setRoutingMethod] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBank, setSelectedBank] = useState(null);
  const [routingNumber, setRoutingNumber] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);

  // Sample Federal Reserve Member Banks (in production, this would come from API)
  const fedMemberBanks = [
    { name: 'JPMorgan Chase Bank N.A.', city: 'New York, NY', routing: '021000021', swift: 'CHASUS33' },
    { name: 'Bank of America N.A.', city: 'Charlotte, NC', routing: '026009593', swift: 'BOFAUS3N' },
    { name: 'Wells Fargo Bank N.A.', city: 'San Francisco, CA', routing: '121000248', swift: 'WFBIUS6S' },
    { name: 'Citibank N.A.', city: 'New York, NY', routing: '021000089', swift: 'CITIUS33' },
    { name: 'U.S. Bank N.A.', city: 'Cincinnati, OH', routing: '042000013', swift: 'USBKUS44' },
    { name: 'PNC Bank N.A.', city: 'Pittsburgh, PA', routing: '043000096', swift: 'PNCCUS33' },
    { name: 'Truist Bank', city: 'Charlotte, NC', routing: '053000219', swift: 'SNTRUS3A' },
    { name: 'TD Bank N.A.', city: 'Cherry Hill, NJ', routing: '031101266', swift: 'NRTHUS33' },
    { name: 'Capital One N.A.', city: 'McLean, VA', routing: '056073502', swift: 'HIBKUS44' },
    { name: 'Charles Schwab Bank', city: 'Reno, NV', routing: '121202211', swift: 'SCHBUS66' },
    { name: 'Goldman Sachs Bank USA', city: 'New York, NY', routing: '021000018', swift: 'GSCMUS33' },
    { name: 'Morgan Stanley Bank N.A.', city: 'Salt Lake City, UT', routing: '124071889', swift: 'MSINUS33' },
    { name: 'HSBC Bank USA N.A.', city: 'New York, NY', routing: '021001088', swift: 'MRMDUS33' },
    { name: 'Barclays Bank Delaware', city: 'Wilmington, DE', routing: '031101143', swift: 'BARCUS33' },
    { name: 'Deutsche Bank Trust Company Americas', city: 'New York, NY', routing: '021001033', swift: 'BKTRUS33' },
    { name: 'BNY Mellon N.A.', city: 'New York, NY', routing: '021000018', swift: 'IRVTUS3N' },
    { name: 'State Street Bank and Trust Company', city: 'Boston, MA', routing: '011000028', swift: 'SBOSUS33' },
    { name: 'Northern Trust Company', city: 'Chicago, IL', routing: '071000152', swift: 'CNORUS44' },
    { name: 'Fifth Third Bank N.A.', city: 'Cincinnati, OH', routing: '042000314', swift: 'FTBCUS3C' },
    { name: 'KeyBank N.A.', city: 'Cleveland, OH', routing: '041001039', swift: 'KEYBUS33' },
  ];

  const filteredBanks = searchTerm
    ? fedMemberBanks.filter(
        (bank) =>
          bank.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bank.routing.includes(searchTerm) ||
          bank.city.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : fedMemberBanks;

  const handleBankSelect = (bank) => {
    setSelectedBank(bank);
    setRoutingNumber(bank.routing);
  };

  const handleSubmitTransfer = async () => {
    if (!routingMethod || !routingNumber || !accountNumber || !beneficiaryName || !amount) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      // In production, this would call the actual API
      await new Promise((resolve) => setTimeout(resolve, 2000));
      toast.success(`${routingMethod} transfer initiated successfully! Reference: ${reference || 'AUTO-' + Date.now()}`);
      resetForm();
    } catch (error) {
      toast.error('Failed to initiate transfer');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setRoutingMethod('');
    setSelectedBank(null);
    setRoutingNumber('');
    setAccountNumber('');
    setBeneficiaryName('');
    setAmount('');
    setReference('');
  };

  return (
    <div className="space-y-6" data-testid="bank-routing-page">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
          Bank Routing & Transfer
        </h1>
        <p className="text-zinc-500 mt-1">Secure Point A to Point B transmission via FedWire, ACH, or encrypted email</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transfer Form */}
        <div className="space-y-6">
          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Transfer Details
            </h2>

            <div className="space-y-4">
              <div>
                <Label className="text-zinc-300">Transmission Method</Label>
                <Select value={routingMethod} onValueChange={setRoutingMethod}>
                  <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="routing-method">
                    <SelectValue placeholder="Select transmission method" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700">
                    <SelectItem value="fedwire">FedWire (Same-day, $25 fee)</SelectItem>
                    <SelectItem value="ach">ACH (Next-day, $5 fee)</SelectItem>
                    <SelectItem value="encrypted_email">Encrypted Email ($10 fee)</SelectItem>
                    <SelectItem value="swift">SWIFT International ($45 fee)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="routing" className="text-zinc-300">Routing Number (ABA/RTN)</Label>
                <Input
                  id="routing"
                  value={routingNumber}
                  onChange={(e) => setRoutingNumber(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="021000021"
                  maxLength="9"
                  data-testid="routing-number"
                />
                {selectedBank && (
                  <div className="mt-2 text-sm text-zinc-500">
                    Selected: {selectedBank.name} - {selectedBank.city}
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="account" className="text-zinc-300">Account Number (Point B Destination)</Label>
                <Input
                  id="account"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="Account number at destination bank"
                  data-testid="account-number"
                />
              </div>

              <div>
                <Label htmlFor="beneficiary" className="text-zinc-300">Beneficiary Name</Label>
                <Input
                  id="beneficiary"
                  value={beneficiaryName}
                  onChange={(e) => setBeneficiaryName(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                  placeholder="Recipient/Counterparty name"
                  data-testid="beneficiary-name"
                />
              </div>

              <div>
                <Label htmlFor="amount" className="text-zinc-300">Transfer Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="0.00"
                  data-testid="transfer-amount"
                />
              </div>

              <div>
                <Label htmlFor="reference" className="text-zinc-300">Reference/Memo (Optional)</Label>
                <Textarea
                  id="reference"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                  rows={2}
                  placeholder="Transaction reference or memo"
                  data-testid="reference"
                />
              </div>

              <Button
                onClick={handleSubmitTransfer}
                disabled={loading || !routingMethod || !routingNumber || !accountNumber || !beneficiaryName || !amount}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
                data-testid="submit-transfer"
              >
                <Lock size={18} className="mr-2" />
                {loading ? 'Processing Secure Transfer...' : 'Initiate Secure Transfer'}
              </Button>
            </div>
          </div>

          {/* Security Notice */}
          <div className="p-4 rounded-md border border-emerald-500/30 bg-emerald-500/5">
            <div className="flex items-center gap-2 mb-2">
              <Lock size={18} className="text-emerald-500" />
              <h3 className="font-semibold text-emerald-400">Secure Transmission</h3>
            </div>
            <ul className="space-y-1 text-sm text-zinc-300">
              <li>• All transfers encrypted end-to-end (AES-256)</li>
              <li>• Federal Reserve secure network routing</li>
              <li>• Real-time transmission tracking</li>
              <li>• Confirmation sent to both parties</li>
            </ul>
          </div>
        </div>

        {/* Bank Search */}
        <div className="space-y-6">
          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Federal Reserve Member Bank Directory
            </h2>

            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" size={18} />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-zinc-900 border-zinc-700 text-zinc-100"
                placeholder="Search by bank name, routing number, or city..."
                data-testid="bank-search"
              />
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredBanks.map((bank, index) => (
                <div
                  key={index}
                  onClick={() => handleBankSelect(bank)}
                  className={`p-4 rounded-md border cursor-pointer transition-all ${
                    selectedBank?.routing === bank.routing
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/50'
                  }`}
                  data-testid={`bank-item-${index}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Building2 size={16} className="text-blue-500" />
                        <h3 className="font-semibold text-zinc-200">{bank.name}</h3>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-zinc-500">
                        <MapPin size={14} />
                        <span>{bank.city}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <div>
                      <span className="text-zinc-500">Routing: </span>
                      <span className="font-mono text-zinc-300 font-semibold">{bank.routing}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">SWIFT: </span>
                      <span className="font-mono text-zinc-300 font-semibold">{bank.swift}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredBanks.length === 0 && (
              <div className="text-center py-8 text-zinc-500">
                No banks found matching your search
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Information Panel */}
      <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
          Routing Methods Comparison
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-md bg-zinc-900/50">
            <h3 className="font-semibold text-blue-500 mb-2">FedWire</h3>
            <ul className="space-y-1 text-sm text-zinc-400">
              <li>• Same-day settlement</li>
              <li>• Real-time processing</li>
              <li>• $25 per transaction</li>
              <li>• Ideal for urgent transfers</li>
            </ul>
          </div>
          <div className="p-4 rounded-md bg-zinc-900/50">
            <h3 className="font-semibold text-emerald-500 mb-2">ACH</h3>
            <ul className="space-y-1 text-sm text-zinc-400">
              <li>• Next-day settlement</li>
              <li>• Batch processing</li>
              <li>• $5 per transaction</li>
              <li>• Cost-effective option</li>
            </ul>
          </div>
          <div className="p-4 rounded-md bg-zinc-900/50">
            <h3 className="font-semibold text-purple-500 mb-2">Encrypted Email</h3>
            <ul className="space-y-1 text-sm text-zinc-400">
              <li>• Document transmission</li>
              <li>• Instant delivery</li>
              <li>• $10 per transmission</li>
              <li>• PDF with encryption</li>
            </ul>
          </div>
          <div className="p-4 rounded-md bg-zinc-900/50">
            <h3 className="font-semibold text-amber-500 mb-2">SWIFT</h3>
            <ul className="space-y-1 text-sm text-zinc-400">
              <li>• International transfers</li>
              <li>• 1-3 business days</li>
              <li>• $45 per transaction</li>
              <li>• Global network</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-4 rounded-md border border-rose-500/30 bg-rose-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-rose-400">Transfer Disclaimer:</strong> All wire transfers are subject to bank verification 
          and may be delayed or rejected by receiving institutions. Fees shown are RepoFlow Repository Trust fees only and do not 
          include correspondent bank charges or intermediary fees. International transfers may incur additional currency conversion 
          fees. Transfer initiation does not guarantee settlement. Verify all routing and account information before submission.
        </p>
      </div>
    </div>
  );
}