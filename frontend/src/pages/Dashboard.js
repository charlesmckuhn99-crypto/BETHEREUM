import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  CheckCircle,
  Plus,
  DollarSign
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsData, transactionsData] = await Promise.all([
        api.getDashboardStats(),
        api.getTransactions()
      ]);
      setStats(statsData);
      setTransactions(transactionsData.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading dashboard...</div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Transactions',
      value: stats?.total_transactions || 0,
      icon: Activity,
      color: '#3b82f6'
    },
    {
      label: 'Active',
      value: stats?.active_transactions || 0,
      icon: TrendingUp,
      color: '#10b981'
    },
    {
      label: 'Completed',
      value: stats?.completed_transactions || 0,
      icon: CheckCircle,
      color: '#8b5cf6'
    },
    {
      label: 'Total Volume',
      value: `$${(stats?.total_volume || 0).toLocaleString()}`,
      icon: DollarSign,
      color: '#f59e0b'
    }
  ];

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
          >
            Dashboard
          </h1>
          <p className="text-zinc-500 mt-1">Overview of your portfolio and transactions</p>
        </div>
        <Button
          onClick={() => navigate('/transactions/new')}
          className="bg-blue-500 hover:bg-blue-600 text-white"
          style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
          data-testid="create-transaction-btn"
        >
          <Plus size={18} className="mr-2" />
          New Transaction
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="p-6 rounded-md border transition-colors hover:border-blue-500/50"
              style={{
                backgroundColor: '#121214',
                borderColor: '#27272a'
              }}
              data-testid={`stat-card-${index}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="p-2 rounded-md"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <Icon size={24} style={{ color: stat.color }} />
                </div>
              </div>
              <div className="font-mono text-2xl font-semibold text-zinc-100">
                {stat.value}
              </div>
              <div className="text-sm text-zinc-500 uppercase tracking-wider mt-1">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Earnings cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className="p-6 rounded-md border"
          style={{
            backgroundColor: '#121214',
            borderColor: '#27272a'
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-md bg-emerald-500/20">
              <TrendingUp size={24} className="text-emerald-500" />
            </div>
            <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>
              Total Interest Earned
            </h3>
          </div>
          <div className="font-mono text-3xl font-semibold text-emerald-500">
            ${(stats?.total_interest_earned || 0).toLocaleString()}
          </div>
        </div>

        <div
          className="p-6 rounded-md border"
          style={{
            backgroundColor: '#121214',
            borderColor: '#27272a'
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-md bg-blue-500/20">
              <DollarSign size={24} className="text-blue-500" />
            </div>
            <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>
              Total Fees Earned
            </h3>
          </div>
          <div className="font-mono text-3xl font-semibold text-blue-500">
            ${(stats?.total_fees_earned || 0).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div
        className="p-6 rounded-md border"
        style={{
          backgroundColor: '#121214',
          borderColor: '#27272a'
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold" style={{ fontFamily: 'Manrope' }}>
            Recent Transactions
          </h2>
          <Button
            variant="ghost"
            onClick={() => navigate('/transactions')}
            className="text-blue-500 hover:text-blue-400"
            data-testid="view-all-transactions"
          >
            View All
          </Button>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            No transactions yet. Create your first transaction to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                onClick={() => navigate(`/transactions/${txn.id}`)}
                className="p-4 rounded-md border hover:bg-zinc-800/50 transition-colors cursor-pointer"
                style={{ borderColor: '#27272a' }}
                data-testid={`transaction-item-${txn.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span
                        className="px-2 py-1 text-xs rounded uppercase font-medium"
                        style={{
                          backgroundColor:
                            txn.transaction_type === 'repo' ? '#3b82f620' : '#10b98120',
                          color: txn.transaction_type === 'repo' ? '#3b82f6' : '#10b981'
                        }}
                      >
                        {txn.transaction_type}
                      </span>
                      <span
                        className="px-2 py-1 text-xs rounded uppercase font-medium"
                        style={{
                          backgroundColor:
                            txn.status === 'active'
                              ? '#10b98120'
                              : txn.status === 'completed'
                              ? '#8b5cf620'
                              : '#71717a20',
                          color:
                            txn.status === 'active'
                              ? '#10b981'
                              : txn.status === 'completed'
                              ? '#8b5cf6'
                              : '#71717a'
                        }}
                      >
                        {txn.status}
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-zinc-500">
                      {new Date(txn.start_date).toLocaleDateString()} -{' '}
                      {new Date(txn.end_date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-lg font-semibold text-zinc-100">
                      ${txn.principal_amount.toLocaleString()}
                    </div>
                    <div className="text-sm text-zinc-500">
                      {txn.interest_rate}% interest
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}