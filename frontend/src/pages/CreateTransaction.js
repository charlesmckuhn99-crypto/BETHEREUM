import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';

export default function CreateTransaction() {
  const [formData, setFormData] = useState({
    transaction_type: '',
    counterparty_id: '',
    principal_amount: '',
    collateral_id: '',
    interest_rate: '',
    fee_rate: '',
    start_date: '',
    end_date: '',
    terms: ''
  });
  const [users, setUsers] = useState([]);
  const [collateral, setCollateral] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [usersData, collateralData] = await Promise.all([
        api.getUsers().catch(() => []),
        api.getCollateral()
      ]);
      setUsers(usersData.filter((u) => u.id !== user.id));
      setCollateral(collateralData.filter((c) => c.status === 'available'));
    } catch (error) {
      toast.error('Failed to load required data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        principal_amount: parseFloat(formData.principal_amount),
        interest_rate: parseFloat(formData.interest_rate),
        fee_rate: parseFloat(formData.fee_rate)
      };

      await api.createTransaction(data);
      toast.success('Transaction created successfully!');
      navigate('/transactions');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl" data-testid="create-transaction-page">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/transactions')}
          className="text-zinc-400 hover:text-zinc-200"
          data-testid="back-button"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1
            className="text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
          >
            Create Transaction
          </h1>
          <p className="text-zinc-500 mt-1">Set up a new repo or securities lending agreement</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div
          className="p-6 rounded-md border space-y-6"
          style={{
            backgroundColor: '#121214',
            borderColor: '#27272a'
          }}
        >
          {/* Transaction Type */}
          <div>
            <Label className="text-zinc-300">Transaction Type</Label>
            <Select
              value={formData.transaction_type}
              onValueChange={(value) => setFormData({ ...formData, transaction_type: value })}
            >
              <SelectTrigger
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                data-testid="transaction-type"
              >
                <SelectValue placeholder="Select transaction type" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700">
                <SelectItem value="repo">Repurchase Agreement (Repo)</SelectItem>
                <SelectItem value="securities_loan">Securities Loan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Counterparty */}
          <div>
            <Label className="text-zinc-300">Counterparty</Label>
            <Select
              value={formData.counterparty_id}
              onValueChange={(value) => setFormData({ ...formData, counterparty_id: value })}
            >
              <SelectTrigger
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                data-testid="counterparty"
              >
                <SelectValue placeholder="Select counterparty" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700">
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.full_name} ({u.role}) - {u.organization || 'No org'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Principal Amount */}
          <div>
            <Label htmlFor="principal_amount" className="text-zinc-300">
              Principal Amount ($)
            </Label>
            <Input
              id="principal_amount"
              type="number"
              step="0.01"
              value={formData.principal_amount}
              onChange={(e) => setFormData({ ...formData, principal_amount: e.target.value })}
              required
              className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
              data-testid="principal-amount"
            />
          </div>

          {/* Collateral */}
          <div>
            <Label className="text-zinc-300">Collateral</Label>
            <Select
              value={formData.collateral_id}
              onValueChange={(value) => setFormData({ ...formData, collateral_id: value })}
            >
              <SelectTrigger
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                data-testid="collateral"
              >
                <SelectValue placeholder="Select collateral" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700">
                {collateral.length === 0 ? (
                  <div className="px-2 py-4 text-sm text-zinc-500 text-center">
                    No available collateral. Create collateral first.
                  </div>
                ) : (
                  collateral.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.security_name} ({c.security_type}) - ${c.current_value.toLocaleString()}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Rates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="interest_rate" className="text-zinc-300">
                Interest Rate (%)
              </Label>
              <Input
                id="interest_rate"
                type="number"
                step="0.01"
                value={formData.interest_rate}
                onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                data-testid="interest-rate"
              />
            </div>
            <div>
              <Label htmlFor="fee_rate" className="text-zinc-300">
                Fee Rate (%)
              </Label>
              <Input
                id="fee_rate"
                type="number"
                step="0.01"
                value={formData.fee_rate}
                onChange={(e) => setFormData({ ...formData, fee_rate: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100 font-mono"
                data-testid="fee-rate"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date" className="text-zinc-300">
                Start Date
              </Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                data-testid="start-date"
              />
            </div>
            <div>
              <Label htmlFor="end_date" className="text-zinc-300">
                End Date
              </Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                required
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                data-testid="end-date"
              />
            </div>
          </div>

          {/* Terms */}
          <div>
            <Label htmlFor="terms" className="text-zinc-300">
              Terms & Conditions (Optional)
            </Label>
            <Textarea
              id="terms"
              value={formData.terms}
              onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
              rows={4}
              className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
              placeholder="Enter any additional terms and conditions..."
              data-testid="terms"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4">
            <Button
              type="submit"
              disabled={loading || !formData.transaction_type || !formData.collateral_id}
              className="bg-blue-500 hover:bg-blue-600 text-white"
              style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
              data-testid="submit-transaction"
            >
              {loading ? 'Creating...' : 'Create Transaction'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/transactions')}
              className="text-zinc-400 hover:text-zinc-200"
            >
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}