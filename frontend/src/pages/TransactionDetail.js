import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle, XCircle, CreditCard } from 'lucide-react';

export default function TransactionDetail() {
  const { id } = useParams();
  const [transaction, setTransaction] = useState(null);
  const [collateral, setCollateral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTransaction();
  }, [id]);

  const fetchTransaction = async () => {
    try {
      const txnData = await api.getTransaction(id);
      setTransaction(txnData);

      // Fetch collateral details
      const collateralData = await api.getCollateralById(txnData.collateral_id);
      setCollateral(collateralData);
    } catch (error) {
      toast.error('Failed to load transaction details');
      navigate('/transactions');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await api.updateTransactionStatus(id, newStatus);
      toast.success('Transaction status updated');
      fetchTransaction();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handlePayment = async () => {
    try {
      // For securities_loan: Pay interest only (loan fee)
      // For repo: Pay full repurchase price (principal + interest + fees)
      const paymentAmount = transaction.transaction_type === 'securities_loan' 
        ? transaction.total_interest  // Interest only for securities loan
        : transaction.principal_amount + transaction.total_interest + transaction.total_fees; // Full repurchase for repo
      
      const description = transaction.transaction_type === 'securities_loan'
        ? `Securities Loan Interest Payment - ${transaction.id}`
        : `Repo Repurchase Payment - ${transaction.id}`;
      
      const { url } = await api.createCheckoutSession(
        transaction.id,
        paymentAmount,
        'usd',
        description
      );
      window.location.href = url;
    } catch (error) {
      toast.error('Failed to initiate payment');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading transaction...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl" data-testid="transaction-detail-page">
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
        <div className="flex-1">
          <h1
            className="text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
          >
            Transaction Details
          </h1>
          <p className="text-zinc-500 mt-1 font-mono text-sm">ID: {transaction.id}</p>
        </div>
        <div>
          <span
            className="px-3 py-1.5 rounded uppercase font-medium text-sm"
            style={{
              backgroundColor:
                transaction.status === 'active'
                  ? '#10b98120'
                  : transaction.status === 'completed'
                  ? '#8b5cf620'
                  : '#71717a20',
              color:
                transaction.status === 'active'
                  ? '#10b981'
                  : transaction.status === 'completed'
                  ? '#8b5cf6'
                  : '#71717a'
            }}
          >
            {transaction.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Transaction info */}
          <div
            className="p-6 rounded-md border"
            style={{
              backgroundColor: '#121214',
              borderColor: '#27272a'
            }}
          >
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Transaction Information
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Type</div>
                <div>
                  <span
                    className="px-2 py-1 text-xs rounded uppercase font-medium"
                    style={{
                      backgroundColor:
                        transaction.transaction_type === 'repo' ? '#3b82f620' : '#10b98120',
                      color: transaction.transaction_type === 'repo' ? '#3b82f6' : '#10b981'
                    }}
                  >
                    {transaction.transaction_type}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">
                  Principal Amount
                </div>
                <div className="text-xl font-mono font-semibold text-zinc-100">
                  ${transaction.principal_amount.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">
                  Interest Rate
                </div>
                <div className="text-lg font-mono font-semibold text-zinc-100">
                  {transaction.interest_rate}%
                </div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Fee Rate</div>
                <div className="text-lg font-mono font-semibold text-zinc-100">
                  {transaction.fee_rate}%
                </div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">
                  Total Interest
                </div>
                <div className="text-lg font-mono font-semibold text-emerald-500">
                  ${transaction.total_interest.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Total Fees</div>
                <div className="text-lg font-mono font-semibold text-blue-500">
                  ${transaction.total_fees.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div
            className="p-6 rounded-md border"
            style={{
              backgroundColor: '#121214',
              borderColor: '#27272a'
            }}
          >
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Timeline
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-zinc-500">Start Date</div>
                <div className="text-zinc-100">
                  {new Date(transaction.start_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-zinc-500">End Date</div>
                <div className="text-zinc-100">
                  {new Date(transaction.end_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-zinc-500">Duration</div>
                <div className="text-zinc-100">
                  {Math.ceil(
                    (new Date(transaction.end_date) - new Date(transaction.start_date)) /
                      (1000 * 60 * 60 * 24)
                  )}{' '}
                  days
                </div>
              </div>
            </div>
          </div>

          {/* Terms */}
          {transaction.terms && (
            <div
              className="p-6 rounded-md border"
              style={{
                backgroundColor: '#121214',
                borderColor: '#27272a'
              }}
            >
              <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
                Terms & Conditions
              </h2>
              <p className="text-zinc-300 whitespace-pre-wrap">{transaction.terms}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Collateral info */}
          {collateral && (
            <div
              className="p-6 rounded-md border"
              style={{
                backgroundColor: '#121214',
                borderColor: '#27272a'
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
                Collateral Details
              </h2>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Security</div>
                  <div className="text-zinc-100 font-medium">{collateral.security_name}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Type</div>
                  <div className="text-zinc-100">{collateral.security_type}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Quantity</div>
                  <div className="text-zinc-100 font-mono">{collateral.quantity}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Value</div>
                  <div className="text-zinc-100 font-mono font-semibold">
                    ${collateral.current_value.toLocaleString()}
                  </div>
                </div>
                {collateral.serialNumber && (
                  <div>
                    <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Serial Number</div>
                    <div className="text-zinc-100 font-mono text-sm">{collateral.serialNumber}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment */}
          <div
            className="p-6 rounded-md border"
            style={{
              backgroundColor: '#121214',
              borderColor: '#27272a'
            }}
          >
            <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              {transaction.transaction_type === 'securities_loan' ? 'Loan Fee Payment' : 'Repurchase Payment'}
            </h2>
            
            {transaction.transaction_type === 'securities_loan' ? (
              // Securities Loan: Interest Only
              <div className="space-y-3 mb-4">
                <div className="text-sm text-zinc-400 mb-2">Securities Loan - Interest Payment Only</div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Collateral Value:</span>
                  <span className="font-mono text-zinc-100">${transaction.principal_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Loan Fee Rate:</span>
                  <span className="font-mono text-zinc-100">{transaction.fee_rate}%</span>
                </div>
                <div className="border-t border-zinc-700 pt-2 flex justify-between">
                  <span className="font-semibold text-zinc-300">Interest Due:</span>
                  <span className="font-mono text-lg font-semibold text-emerald-500">
                    ${transaction.total_interest.toLocaleString()}
                  </span>
                </div>
                <div className="text-xs text-zinc-500 italic">
                  Collateral acts as security - not included in payment
                </div>
              </div>
            ) : (
              // Repo: Full Repurchase Price
              <div className="space-y-3 mb-4">
                <div className="text-sm text-zinc-400 mb-2">Repo Transaction - Full Repurchase Amount</div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Purchase Price:</span>
                  <span className="font-mono text-zinc-100">${transaction.principal_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Repo Interest:</span>
                  <span className="font-mono text-zinc-100">${transaction.total_interest.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Fees:</span>
                  <span className="font-mono text-zinc-100">${transaction.total_fees.toLocaleString()}</span>
                </div>
                <div className="border-t border-zinc-700 pt-2 flex justify-between">
                  <span className="font-semibold text-zinc-300">Repurchase Price:</span>
                  <span className="font-mono text-lg font-semibold text-emerald-500">
                    ${(transaction.principal_amount + transaction.total_interest + transaction.total_fees).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
            
            <Button
              onClick={handlePayment}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white"
              style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
              data-testid="pay-now-btn"
            >
              <CreditCard size={18} className="mr-2" />
              {transaction.transaction_type === 'securities_loan' ? 'Pay Interest' : 'Pay Repurchase Price'}
            </Button>
          </div>

          {/* Actions */}
          {transaction.status === 'active' && (
            <div
              className="p-6 rounded-md border"
              style={{
                backgroundColor: '#121214',
                borderColor: '#27272a'
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
                Actions
              </h2>
              <div className="space-y-2">
                <Button
                  onClick={() => updateStatus('completed')}
                  disabled={updating}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                  data-testid="complete-transaction"
                >
                  <CheckCircle size={18} className="mr-2" />
                  Mark as Completed
                </Button>
                <Button
                  onClick={() => updateStatus('cancelled')}
                  disabled={updating}
                  variant="destructive"
                  className="w-full"
                  data-testid="cancel-transaction"
                >
                  <XCircle size={18} className="mr-2" />
                  Cancel Transaction
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}