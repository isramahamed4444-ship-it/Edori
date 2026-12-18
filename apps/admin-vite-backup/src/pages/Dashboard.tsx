import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ArrowLeftRight,
  AlertOctagon,
  Users,
  DollarSign,
  ArrowUpRight,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import { adminApi } from '../services/api';
import { DashboardStats } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError('Failed to load dashboard metrics. Ensure the API backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatCurrency = (cents: number = 0) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <RefreshCw className="w-8 h-8 text-[#462D81] animate-spin mb-4" />
        <p className="text-sm font-medium text-[#5C5677]">Loading real-time platform statistics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center max-w-lg mx-auto">
        <AlertOctagon className="w-10 h-10 text-rose-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-rose-900">Dashboard Unavailable</h3>
        <p className="text-sm text-rose-700 mt-1 mb-4">{error}</p>
        <button
          onClick={fetchStats}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const totalVolumeCents = stats.stats?.totalVolume ?? 0;
  const totalTx = stats.stats?.totalTransactions ?? 0;
  const completedTx = stats.stats?.completedTransactions ?? 0;
  const pendingTx = stats.stats?.pendingTransactions ?? 0;
  const activeUsers = stats.stats?.totalUsers ?? 0;

  const successRate = totalTx > 0 ? Math.round((completedTx / totalTx) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Volume */}
        <div className="bg-white p-5 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6F55B5]">Total Volume</span>
            <div className="w-9 h-9 rounded-xl bg-[#FAF9FD] border border-[#ECE9F5] flex items-center justify-center text-[#462D81]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#191626] font-mono tracking-tight">
            {formatCurrency(totalVolumeCents)}
          </div>
          <div className="mt-2 text-xs text-[#16845B] flex items-center font-medium">
            <TrendingUp className="w-3.5 h-3.5 mr-1 inline" />
            <span>Simulated Ledger</span>
          </div>
        </div>

        {/* Successful Swaps */}
        <div className="bg-white p-5 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6F55B5]">Successful Swaps</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#16845B]">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#191626] font-mono tracking-tight">
            {completedTx}
          </div>
          <div className="mt-2 text-xs text-[#5C5677] font-medium">
            <span className="text-emerald-700 font-semibold">{successRate}%</span> completion rate
          </div>
        </div>

        {/* Reconciliation Alert */}
        <div className="bg-white p-5 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6F55B5]">Pending Review</span>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                pendingTx > 0
                  ? 'bg-amber-100 text-amber-800 animate-pulse'
                  : 'bg-slate-50 text-slate-500'
              }`}
            >
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#191626] font-mono tracking-tight">
            {pendingTx}
          </div>
          <div className="mt-2 text-xs font-medium">
            {pendingTx > 0 ? (
              <Link to="/transactions?status=PROCESSING" className="text-amber-700 hover:underline">
                Requires Operator Review →
              </Link>
            ) : (
              <span className="text-emerald-700">All Corridors Balanced</span>
            )}
          </div>
        </div>

        {/* Active Customers */}
        <div className="bg-white p-5 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6F55B5]">Active Users</span>
            <div className="w-9 h-9 rounded-xl bg-[#FAF9FD] border border-[#ECE9F5] flex items-center justify-center text-[#462D81]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#191626] font-mono tracking-tight">
            {activeUsers}
          </div>
          <div className="mt-2 text-xs text-[#5C5677] font-medium">
            <span>Verified Phone MSISDNs</span>
          </div>
        </div>
      </div>

      {/* Corridor Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Zaad -> eDahab */}
        <div className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-emerald-600"></div>
              <h4 className="text-sm font-bold text-[#191626]">Corridor: Zaad → eDahab</h4>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
              Active Corridor
            </span>
          </div>
          <div className="flex items-baseline space-x-3 mb-2">
            <span className="text-3xl font-bold font-mono text-[#191626]">{stats.zaadToEdahabCount}</span>
            <span className="text-xs text-[#5C5677]">total exchange requests</span>
          </div>
          <p className="text-xs text-[#5C5677] leading-relaxed">
            Telesom Zaad USD debited via push prompt, Dahabshiil eDahab credited automatically in simulated sandbox.
          </p>
        </div>

        {/* eDahab -> Zaad */}
        <div className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-rose-600"></div>
              <h4 className="text-sm font-bold text-[#191626]">Corridor: eDahab → Zaad</h4>
            </div>
            <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
              Active Corridor
            </span>
          </div>
          <div className="flex items-baseline space-x-3 mb-2">
            <span className="text-3xl font-bold font-mono text-[#191626]">{stats.edahabToZaadCount}</span>
            <span className="text-xs text-[#5C5677]">total exchange requests</span>
          </div>
          <p className="text-xs text-[#5C5677] leading-relaxed">
            Dahabshiil eDahab USD debited, Telesom Zaad credited with deterministic minor-unit exchange calculations.
          </p>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#F0EEF7] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#191626]">Recent Transactions</h3>
            <p className="text-xs text-[#5C5677] mt-0.5">Live transaction log across all exchange corridors</p>
          </div>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-[#462D81] hover:text-[#3B256E] flex items-center space-x-1"
          >
            <span>View Full Ledger</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.recentTransactions && stats.recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9FD] text-[#6F55B5] uppercase font-semibold tracking-wider border-b border-[#E5E3F0]">
                <tr>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Corridor</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Fee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EEF7]">
                {stats.recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-[#462D81]">
                      <Link to={`/transactions/${tx.id}`} className="hover:underline">
                        {tx.id.substring(0, 8)}...
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#191626]">{tx.user?.name || 'Customer'}</div>
                      <div className="text-[11px] text-[#5C5677] font-mono">{tx.sourcePhone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold">{tx.sourceWallet}</span> →{' '}
                      <span className="font-semibold">{tx.destinationWallet}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#191626]">
                      {formatCurrency(tx.sourceAmount)}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#5C5677]">
                      {formatCurrency(tx.feeAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="py-3 px-4 text-[#5C5677] whitespace-nowrap">
                      {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-[#5C5677]">
            <Wallet className="w-8 h-8 mx-auto text-[#8C87A6] mb-2" />
            <p className="text-sm font-medium">No transactions recorded yet</p>
            <p className="text-xs text-[#8C87A6] mt-1">Initiate a transfer from the mobile application or API</p>
          </div>
        )}
      </div>
    </div>
  );
};
