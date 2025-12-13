import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { TrendingUp, TrendingDown, DollarSign, Scale, Shield, Activity } from 'lucide-react';

export default function AccountDashboard() {
  const [balance, setBalance] = useState(null);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [balanceData, tradesData] = await Promise.all([
        api.getAccountBalance(),
        api.getUserTrades()
      ]);
      setBalance(balanceData);
      setTrades(tradesData);
    } catch (error) {
      toast.error('Failed to load account data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading account...</div>
      </div>
    );
  }

  const marginUtilization = balance.total_collateral_value > 0 
    ? (balance.utilized_margin / balance.total_collateral_value * 100)
    : 0;

  return (
    <div className="space-y-6" data-testid="account-dashboard">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
          Account Overview
        </h1>
        <p className="text-zinc-500 mt-1">Member Account Balance & Portfolio Management</p>
      </div>

      {/* Account Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-md bg-blue-500/20">
              <Shield size={24} className="text-blue-500" />
            </div>
          </div>
          <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Total Collateral Value</div>
          <div className="font-mono text-3xl font-semibold text-blue-500">
            ${balance.total_collateral_value.toLocaleString()}
          </div>
        </div>

        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-md bg-emerald-500/20">
              <TrendingUp size={24} className="text-emerald-500" />
            </div>
          </div>
          <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Available Margin</div>
          <div className="font-mono text-3xl font-semibold text-emerald-500">
            ${balance.available_margin.toLocaleString()}
          </div>
        </div>

        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-md bg-amber-500/20">
              <Activity size={24} className="text-amber-500" />
            </div>
          </div>
          <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Utilized Margin</div>
          <div className="font-mono text-3xl font-semibold text-amber-500">
            ${balance.utilized_margin.toLocaleString()}
          </div>
        </div>

        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-md bg-purple-500/20">
              <Scale size={24} className="text-purple-500" />
            </div>
          </div>
          <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Leverage Ratio</div>
          <div className="font-mono text-3xl font-semibold text-purple-500">
            {balance.leverage_ratio.toFixed(2)}%
          </div>
        </div>

        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-md bg-rose-500/20">
              <TrendingDown size={24} className="text-rose-500" />
            </div>
          </div>
          <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Outstanding Obligations</div>
          <div className="font-mono text-3xl font-semibold text-rose-500">
            ${balance.outstanding_obligations.toLocaleString()}
          </div>
        </div>

        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-md bg-blue-500/20">
              <DollarSign size={24} className="text-blue-500" />
            </div>
          </div>
          <div className="text-sm text-zinc-500 uppercase tracking-wider mb-1">Net Position</div>
          <div className={`font-mono text-3xl font-semibold ${balance.net_position >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            ${balance.net_position.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Margin Utilization Bar */}
      <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
          Margin Utilization
        </h2>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">Used: ${balance.utilized_margin.toLocaleString()}</span>
            <span className="text-zinc-400">Available: ${balance.available_margin.toLocaleString()}</span>
          </div>
          <div className="w-full h-4 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.min(marginUtilization, 100)}%`,
                backgroundColor: marginUtilization > 80 ? '#f43f5e' : marginUtilization > 60 ? '#f59e0b' : '#10b981'
              }}
            />
          </div>
          <div className="text-center text-sm font-mono text-zinc-400">
            {marginUtilization.toFixed(2)}% Utilized
          </div>
        </div>
      </div>

      {/* Recent Trades */}
      <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
          Recent Trades
        </h2>
        {trades.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">No trades yet</div>
        ) : (
          <div className="space-y-3">
            {trades.slice(0, 10).map((trade) => (
              <div
                key={trade.id}
                className="p-4 rounded-md border hover:border-blue-500/50 transition-colors"
                style={{ borderColor: '#27272a' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 text-xs rounded uppercase font-medium ${
                        trade.seller_id === balance.user_id ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'
                      }`}>
                        {trade.seller_id === balance.user_id ? 'SELL' : 'BUY'}
                      </span>
                      <span className="text-sm text-zinc-400">Collateral ID: {trade.collateral_id.slice(0, 8)}...</span>
                    </div>
                    <div className="mt-2 text-sm text-zinc-500">
                      {new Date(trade.executed_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-lg font-semibold text-zinc-100">
                      ${trade.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-zinc-500">
                      Qty: {trade.quantity}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="p-4 rounded-md border border-rose-500/30 bg-rose-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-rose-400">Risk Disclosure:</strong> Exempt securities trading involves substantial risk. 
          Past performance is not indicative of future results. Margin trading increases risk and potential losses. 
          RepoFlow Repository Trust is not liable for market losses or counterparty defaults.
        </p>
      </div>
    </div>
  );
}