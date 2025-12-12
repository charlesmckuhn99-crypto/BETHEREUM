import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const [paymentDetails, setPaymentDetails] = useState(null);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    } else {
      setStatus('error');
    }
  }, [sessionId]);

  const pollPaymentStatus = async (attempts = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const data = await api.getCheckoutStatus(sessionId);
      setPaymentDetails(data);

      if (data.payment_status === 'paid') {
        setStatus('success');
        return;
      } else if (data.status === 'expired') {
        setStatus('expired');
        return;
      }

      // Continue polling
      setTimeout(() => pollPaymentStatus(attempts + 1), pollInterval);
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center" data-testid="payment-success-page">
      <div
        className="max-w-md w-full p-8 rounded-lg border text-center"
        style={{ backgroundColor: '#121214', borderColor: '#27272a' }}
      >
        {status === 'checking' && (
          <>
            <Loader2 className="mx-auto mb-4 text-blue-500 animate-spin" size={48} />
            <h2 className="text-2xl font-semibold mb-2" style={{ fontFamily: 'Manrope' }}>
              Verifying Payment
            </h2>
            <p className="text-zinc-400">Please wait while we confirm your payment...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="mx-auto mb-4 text-emerald-500" size={48} />
            <h2 className="text-2xl font-semibold mb-2 text-emerald-500" style={{ fontFamily: 'Manrope' }}>
              Payment Successful!
            </h2>
            <p className="text-zinc-400 mb-4">Your payment has been processed successfully.</p>
            {paymentDetails && (
              <div className="mb-6 p-4 rounded-md bg-zinc-900 text-left">
                <div className="flex justify-between mb-2">
                  <span className="text-zinc-500">Amount:</span>
                  <span className="font-mono text-zinc-100">
                    ${(paymentDetails.amount_total / 100).toFixed(2)} {paymentDetails.currency.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Status:</span>
                  <span className="text-emerald-500 font-medium">{paymentDetails.payment_status}</span>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Button
                onClick={() => navigate('/transactions')}
                className="w-full bg-blue-500 hover:bg-blue-600"
              >
                View Transactions
              </Button>
              <Button
                onClick={() => navigate('/')}
                variant="ghost"
                className="w-full text-zinc-400"
              >
                Back to Dashboard
              </Button>
            </div>
          </>
        )}

        {(status === 'error' || status === 'expired' || status === 'timeout') && (
          <>
            <XCircle className="mx-auto mb-4 text-rose-500" size={48} />
            <h2 className="text-2xl font-semibold mb-2 text-rose-500" style={{ fontFamily: 'Manrope' }}>
              {status === 'timeout' ? 'Verification Timeout' : 'Payment Issue'}
            </h2>
            <p className="text-zinc-400 mb-6">
              {status === 'timeout'
                ? 'Payment verification timed out. Please check your email for confirmation.'
                : 'There was an issue with your payment. Please try again.'}
            </p>
            <div className="space-y-2">
              <Button
                onClick={() => navigate('/transactions')}
                className="w-full bg-blue-500 hover:bg-blue-600"
              >
                Back to Transactions
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}