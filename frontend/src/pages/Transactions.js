import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter } from 'lucide-react';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, filterStatus]);

  const fetchTransactions = async () => {
    try {
      const data = await api.getTransactions();
      setTransactions(data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    if (filterStatus !== 'all') {
      filtered = filtered.filter((t) => t.status === filterStatus);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (t) =>
          t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.transaction_type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTransactions(filtered);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading transactions...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="transactions-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
          >
            Transactions
          </h1>
          <p className="text-zinc-500 mt-1">Manage your repo and securities lending transactions</p>
        </div>
        <Button
          onClick={() => navigate('/transactions/new')}
          className="bg-blue-500 hover:bg-blue-600 text-white"
          style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
          data-testid="new-transaction-btn"
        >
          <Plus size={18} className="mr-2" />
          New Transaction
        </Button>
      </div>

      {/* Filters */}
      <div
        className="p-4 rounded-md border flex items-center gap-4"
        style={{
          backgroundColor: '#121214',
          borderColor: '#27272a'
        }}
      >
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500"
            size={18}
          />
          <Input
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-zinc-900 border-zinc-700 text-zinc-100"
            data-testid="search-input"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-zinc-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-md bg-zinc-900 border border-zinc-700 text-zinc-100"
            data-testid="status-filter"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Transactions table */}
      <div
        className="rounded-md border overflow-hidden"
        style={{
          backgroundColor: '#121214',
          borderColor: '#27272a'
        }}
      >
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            {transactions.length === 0
              ? 'No transactions yet. Create your first transaction to get started.'
              : 'No transactions match your filters.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead
                className="border-b"
                style={{
                  backgroundColor: '#1c1c1f',
                  borderColor: '#27272a'
                }}
              >
                <tr>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Type
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Amount
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Interest Rate
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Period
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Status
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider"
                    style={{ color: '#a1a1aa' }}
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((txn, index) => (
                  <tr
                    key={txn.id}
                    className="border-b hover:bg-zinc-800/50 transition-colors cursor-pointer"
                    style={{ borderColor: '#27272a' }}
                    onClick={() => navigate(`/transactions/${txn.id}`)}
                    data-testid={`transaction-row-${index}`}
                  >
                    <td className="px-4 py-4">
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
                    </td>
                    <td className="px-4 py-4 font-mono text-zinc-100">
                      ${txn.principal_amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 font-mono text-zinc-100">{txn.interest_rate}%</td>
                    <td className="px-4 py-4 text-sm text-zinc-400">
                      {new Date(txn.start_date).toLocaleDateString()} -{' '}
                      {new Date(txn.end_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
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
                    </td>
                    <td className="px-4 py-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/transactions/${txn.id}`);
                        }}
                        className="text-blue-500 hover:text-blue-400"
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}