import React, { useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Check, Crown, Building2, Zap, CreditCard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Membership() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const plans = [
    {
      name: 'Basic',
      price: 0,
      period: 'Forever Free',
      icon: Building2,
      color: '#71717a',
      features: [
        'Access to marketplace',
        'Basic collateral management',
        'Standard transaction fees apply',
        'Email support',
        'Document generation ($25-100/doc)',
        'Wire transfers ($15-45 each)'
      ],
      limitations: [
        'No fee discounts',
        'Standard processing times',
        'Limited to 10 transactions/month'
      ]
    },
    {
      name: 'Professional',
      price: 99,
      period: 'per month',
      icon: Zap,
      color: '#3b82f6',
      popular: true,
      features: [
        'All Basic features',
        '25% reduced transaction fees',
        'Priority wire processing',
        'Unlimited transactions',
        'Free document generation',
        'Priority email support',
        'Advanced analytics dashboard',
        'Margin trading up to 2x leverage'
      ],
      limitations: []
    },
    {
      name: 'Institutional',
      price: 'Custom',
      period: 'Volume-based',
      icon: Crown,
      color: '#f59e0b',
      features: [
        'All Professional features',
        '50% reduced transaction fees',
        'Dedicated account manager',
        'Custom integration support',
        'API access',
        'Margin trading up to 5x leverage',
        'Treasury Direct integration',
        'FRB circulars access',
        'Bulk processing discounts',
        'White-label options'
      ],
      limitations: []
    }
  ];

  const handleSubscribe = async (planName, price) => {
    if (price === 0) {
      toast.info('You are already on the Basic (Free) plan');
      return;
    }

    if (price === 'Custom') {
      toast.info('Please contact support@repoflow.com for institutional pricing');
      return;
    }

    setLoading(true);
    try {
      const { url } = await api.createCheckoutSession(
        'membership-' + Date.now(),
        price,
        'usd',
        `${planName} Membership - Monthly Subscription`
      );
      window.location.href = url;
    } catch (error) {
      toast.error('Failed to initiate checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto" data-testid="membership-page">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-semibold tracking-tight mb-3" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
          Membership Plans
        </h1>
        <p className="text-zinc-500 text-lg">Choose the right plan for your institutional needs</p>
        <div className="mt-4 inline-block px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30">
          <span className="text-blue-400 font-semibold">Current Plan: </span>
          <span className="text-zinc-200">Basic (Free)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {plans.map((plan, index) => {
          const Icon = plan.icon;
          return (
            <div
              key={index}
              className={`p-6 rounded-lg border relative ${
                plan.popular ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-zinc-700'
              }`}
              style={{ backgroundColor: '#121214' }}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="px-4 py-1 rounded-full text-xs font-bold bg-blue-500 text-white">
                    MOST POPULAR
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className="inline-block p-3 rounded-full mb-4" style={{ backgroundColor: `${plan.color}20` }}>
                  <Icon size={32} style={{ color: plan.color }} />
                </div>
                <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Manrope', color: plan.color }}>
                  {plan.name}
                </h2>
                <div className="mb-2">
                  {typeof plan.price === 'number' ? (
                    <>
                      <span className="text-4xl font-bold" style={{ fontFamily: 'JetBrains Mono' }}>
                        ${plan.price}
                      </span>
                      <span className="text-zinc-500 text-sm ml-2">{plan.period}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-4xl font-bold" style={{ fontFamily: 'Manrope' }}>
                        {plan.price}
                      </span>
                      <div className="text-zinc-500 text-sm">{plan.period}</div>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Check size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-300">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => handleSubscribe(plan.name, plan.price)}
                disabled={loading || plan.price === 0}
                className={`w-full ${
                  plan.popular
                    ? 'bg-blue-500 hover:bg-blue-600 text-white'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                }`}
                data-testid={`subscribe-${plan.name.toLowerCase()}`}
              >
                {plan.price === 0 ? 'Current Plan' : plan.price === 'Custom' ? 'Contact Sales' : 'Subscribe Now'}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Fee Calculator */}
      <div className="p-6 rounded-lg border mb-12" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-2xl font-semibold mb-6" style={{ fontFamily: 'Manrope' }}>
          Transaction Fee Calculator
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-md bg-zinc-900/50">
            <div className="text-sm text-zinc-500 mb-2">Basic Plan</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Securities Loan Fee:</span>
                <span className="font-mono text-zinc-100">2.50%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Trading Commission:</span>
                <span className="font-mono text-zinc-100">1.00%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Wire Transfer:</span>
                <span className="font-mono text-zinc-100">$25</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-md bg-blue-500/10 border border-blue-500/30">
            <div className="text-sm text-blue-400 mb-2 font-semibold">Professional Plan (Save 25%)</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Securities Loan Fee:</span>
                <span className="font-mono text-emerald-400">1.88%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Trading Commission:</span>
                <span className="font-mono text-emerald-400">0.75%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Wire Transfer:</span>
                <span className="font-mono text-emerald-400">$19</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/30">
            <div className="text-sm text-amber-400 mb-2 font-semibold">Institutional (Save 50%)</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Securities Loan Fee:</span>
                <span className="font-mono text-emerald-400">1.25%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Trading Commission:</span>
                <span className="font-mono text-emerald-400">0.50%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Wire Transfer:</span>
                <span className="font-mono text-emerald-400">$13</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pay Transaction Fees */}
      <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Manrope' }}>
              Pay Transaction Fees
            </h2>
            <p className="text-zinc-500 mt-1">Outstanding fees from completed transactions</p>
          </div>
          <CreditCard size={32} className="text-blue-500" />
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-md bg-zinc-900/50 flex items-center justify-between">
            <div>
              <div className="font-semibold text-zinc-200">Pending Transaction Fees</div>
              <div className="text-sm text-zinc-500">From 0 completed transactions</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-mono font-bold text-zinc-100">$0.00</div>
              <Button
                size="sm"
                className="mt-2 bg-blue-500 hover:bg-blue-600"
                disabled
              >
                Pay Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-8 p-4 rounded-md border border-amber-500/30 bg-amber-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-amber-400">Membership Terms:</strong> Professional and Institutional memberships are billed monthly. 
          Cancel anytime with 30 days notice. Fee discounts apply immediately upon upgrade. RepoFlow Repository Trust reserves 
          the right to modify pricing with 60 days advance notice to members.
        </p>
      </div>
    </div>
  );
}