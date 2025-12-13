import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Flag, DollarSign, Calendar, TrendingUp, Shield, FileCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function TreasuryDirect() {
  const { user } = useAuth();
  const [securityType, setSecurityType] = useState('');
  const [bidType, setBidType] = useState('');
  const [amount, setAmount] = useState('');
  const [yieldRate, setYieldRate] = useState('');
  const [collateralPledge, setCollateralPledge] = useState('');
  const [loading, setLoading] = useState(false);

  const treasurySecurities = [
    { value: 'tbill_4week', label: '4-Week Treasury Bill', maturity: '28 days', minBid: 100 },
    { value: 'tbill_8week', label: '8-Week Treasury Bill', maturity: '56 days', minBid: 100 },
    { value: 'tbill_13week', label: '13-Week Treasury Bill', maturity: '91 days', minBid: 100 },
    { value: 'tbill_26week', label: '26-Week Treasury Bill', maturity: '182 days', minBid: 100 },
    { value: 'tbill_52week', label: '52-Week Treasury Bill', maturity: '364 days', minBid: 100 },
    { value: 'tnote_2year', label: '2-Year Treasury Note', maturity: '2 years', minBid: 100 },
    { value: 'tnote_3year', label: '3-Year Treasury Note', maturity: '3 years', minBid: 100 },
    { value: 'tnote_5year', label: '5-Year Treasury Note', maturity: '5 years', minBid: 100 },
    { value: 'tnote_7year', label: '7-Year Treasury Note', maturity: '7 years', minBid: 100 },
    { value: 'tnote_10year', label: '10-Year Treasury Note', maturity: '10 years', minBid: 100 },
    { value: 'tbond_20year', label: '20-Year Treasury Bond', maturity: '20 years', minBid: 100 },
    { value: 'tbond_30year', label: '30-Year Treasury Bond', maturity: '30 years', minBid: 100 },
    { value: 'tips_5year', label: '5-Year TIPS (Inflation Protected)', maturity: '5 years', minBid: 100 },
    { value: 'tips_10year', label: '10-Year TIPS (Inflation Protected)', maturity: '10 years', minBid: 100 },
    { value: 'strips_principal', label: 'STRIPS - Principal Only', maturity: 'Various', minBid: 1000 },
    { value: 'strips_interest', label: 'STRIPS - Interest Only', maturity: 'Various', minBid: 1000 },
  ];

  const handleSubmitBid = async () => {
    if (!securityType || !bidType || !amount) {
      toast.error('Please fill all required fields');
      return;
    }

    if (bidType === 'competitive' && !yieldRate) {
      toast.error('Competitive bids require a yield rate');
      return;
    }

    setLoading(true);
    try {
      // Simulate bid submission
      await new Promise((resolve) => setTimeout(resolve, 2000));
      toast.success(`Competitive bid submitted successfully! Bid ID: TDB-${Date.now()}`);
      resetForm();
    } catch (error) {
      toast.error('Failed to submit bid');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSecurityType('');
    setBidType('');
    setAmount('');
    setYieldRate('');
    setCollateralPledge('');
  };

  const selectedSecurity = treasurySecurities.find(s => s.value === securityType);

  return (
    <div className="max-w-7xl mx-auto" data-testid="treasury-direct-page">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-full bg-blue-500/20">
          <Flag size={32} className="text-blue-500" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Treasury Direct - Competitive Bidding
          </h1>
          <p className="text-zinc-500 mt-1">Submit competitive bids for U.S. Treasury securities with collateral pledge</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bidding Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-6" style={{ fontFamily: 'Manrope' }}>
              Submit Competitive Bid
            </h2>

            <div className="space-y-4">
              <div>
                <Label className="text-zinc-300">Treasury Security Type</Label>
                <Select value={securityType} onValueChange={setSecurityType}>
                  <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="security-type">
                    <SelectValue placeholder="Select treasury security" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700 max-h-[400px]">
                    <div className="px-2 py-2 text-xs font-semibold text-zinc-500 uppercase">Treasury Bills</div>
                    {treasurySecurities.filter(s => s.value.startsWith('tbill')).map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                    <div className="px-2 py-2 text-xs font-semibold text-zinc-500 uppercase mt-2">Treasury Notes</div>
                    {treasurySecurities.filter(s => s.value.startsWith('tnote')).map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                    <div className="px-2 py-2 text-xs font-semibold text-zinc-500 uppercase mt-2">Treasury Bonds</div>
                    {treasurySecurities.filter(s => s.value.startsWith('tbond')).map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                    <div className="px-2 py-2 text-xs font-semibold text-zinc-500 uppercase mt-2">TIPS & STRIPS</div>
                    {treasurySecurities.filter(s => s.value.startsWith('tips') || s.value.startsWith('strips')).map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedSecurity && (
                  <div className="mt-2 text-sm text-zinc-500">
                    Maturity: {selectedSecurity.maturity} | Min Bid: ${selectedSecurity.minBid.toLocaleString()}
                  </div>
                )}
              </div>

              <div>
                <Label className="text-zinc-300">Bid Type</Label>
                <Select value={bidType} onValueChange={setBidType}>
                  <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="bid-type">
                    <SelectValue placeholder="Select bid type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700">
                    <SelectItem value="competitive">Competitive Bid (Specify Yield)</SelectItem>
                    <SelectItem value="noncompetitive">Non-Competitive Bid (Market Rate)</SelectItem>
                  </SelectContent>
                </Select>
                <div className="mt-2 text-xs text-zinc-500">
                  {bidType === 'competitive' ? 'Specify your desired yield rate. Awarded only if your rate is accepted.' : 'Accept whatever rate is determined at auction. Guaranteed allocation up to $10M.'}
                </div>
              </div>

              <div>
                <Label htmlFor="amount" className="text-zinc-300">Bid Amount ($)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="Minimum $100"
                  min="100"
                  step="100"
                  data-testid="bid-amount"
                />
              </div>

              {bidType === 'competitive' && (
                <div>
                  <Label htmlFor="yield" className="text-zinc-300">Desired Yield Rate (%)</Label>
                  <Input
                    id="yield"
                    type="number"
                    step="0.001"
                    value={yieldRate}
                    onChange={(e) => setYieldRate(e.target.value)}
                    className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                    placeholder="e.g., 4.750"
                    data-testid="yield-rate"
                  />
                  <div className="mt-2 text-xs text-zinc-500">
                    Enter your maximum acceptable yield for bills, or minimum acceptable yield for notes/bonds
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="collateral" className="text-zinc-300">Pledge Collateral (Optional)</Label>
                <Textarea
                  id="collateral"
                  value={collateralPledge}
                  onChange={(e) => setCollateralPledge(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                  rows={3}
                  placeholder="Describe collateral to pledge for margin requirements (exempt securities, cash equivalents, etc.)"
                  data-testid="collateral-pledge"
                />
              </div>

              <div className="pt-4">
                <Button
                  onClick={handleSubmitBid}
                  disabled={loading || !securityType || !bidType || !amount}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                  style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
                  data-testid="submit-bid"
                >
                  <FileCheck size={18} className="mr-2" />
                  {loading ? 'Submitting Bid...' : 'Submit Competitive Bid'}
                </Button>
              </div>
            </div>
          </div>

          {/* Auction Calendar */}
          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Upcoming Treasury Auctions
            </h2>
            <div className="space-y-3">
              {[
                { type: '13-Week T-Bill', date: 'Every Monday', time: '11:30 AM ET' },
                { type: '26-Week T-Bill', date: 'Every Monday', time: '11:30 AM ET' },
                { type: '52-Week T-Bill', date: 'Every 4th Thursday', time: '11:30 AM ET' },
                { type: '2-Year Note', date: 'End of each month', time: '1:00 PM ET' },
                { type: '5-Year Note', date: 'End of each month', time: '1:00 PM ET' },
                { type: '10-Year Note', date: 'Mid & End of month', time: '1:00 PM ET' },
                { type: '30-Year Bond', date: 'Mid-month', time: '1:00 PM ET' },
              ].map((auction, idx) => (
                <div key={idx} className="p-3 rounded-md bg-zinc-900/50 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-zinc-200">{auction.type}</div>
                    <div className="text-sm text-zinc-500">{auction.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono text-blue-400">{auction.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-6">
          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <div className="flex items-center gap-2 mb-4">
              <Shield size={24} className="text-emerald-500" />
              <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>Collateral Pledge</h3>
            </div>
            <div className="space-y-3 text-sm text-zinc-300">
              <p>Pledge your exempt securities as collateral for Treasury bids:</p>
              <ul className="space-y-2 ml-4">
                <li>• Maintains ownership of collateral</li>
                <li>• Grants priority security interest to RepoFlow Trust</li>
                <li>• Released upon settlement or bid rejection</li>
                <li>• Enables leveraged bidding capacity</li>
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={24} className="text-blue-500" />
              <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>STRIPS Explained</h3>
            </div>
            <div className="space-y-3 text-sm text-zinc-300">
              <p><strong>Separate Trading of Registered Interest and Principal Securities</strong></p>
              <ul className="space-y-2 ml-4">
                <li>• <strong>Principal STRIPS:</strong> Zero-coupon bond from principal payment</li>
                <li>• <strong>Interest STRIPS:</strong> Zero-coupon bond from each interest payment</li>
                <li>• Trade at deep discount to face value</li>
                <li>• Mature at par value</li>
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-lg border border-emerald-500/30 bg-emerald-500/5">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign size={20} className="text-emerald-500" />
              <h3 className="font-semibold text-emerald-400">Competitive Bid Advantages</h3>
            </div>
            <ul className="space-y-2 text-sm text-zinc-300">
              <li>• Potential for better yields</li>
              <li>• Control over pricing</li>
              <li>• No $10M limit (institutional)</li>
              <li>• Strategic positioning</li>
            </ul>
          </div>

          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <div className="flex items-center gap-2 mb-3">
              <Calendar size={20} className="text-amber-500" />
              <h3 className="font-semibold" style={{ fontFamily: 'Manrope' }}>Settlement</h3>
            </div>
            <div className="text-sm text-zinc-300">
              <p>Auction results typically announced same day.</p>
              <p className="mt-2">Settlement occurs on issue date (usually 1-7 days after auction).</p>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 rounded-md border border-rose-500/30 bg-rose-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-rose-400">Treasury Direct Disclaimer:</strong> Competitive bids are not guaranteed allocation. 
          If your specified yield is not accepted, your bid will be rejected. Pledged collateral grants a priority security interest 
          to RepoFlow Repository Trust. U.S. Treasury securities carry minimal credit risk but are subject to interest rate risk. 
          This system facilitates bid submission; actual auction participation subject to Treasury Department approval.
        </p>
      </div>
    </div>
  );
}