import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, RefreshCw, Eye, ArrowUpDown } from 'lucide-react';
import { adminApi } from '../services/api';
import { Transaction } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';

export const Transactions: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [corridor, setCorridor] = useState(searchParams.get('corridor') || '');
  const [page, setPage] = useState(1);
  const limit = 15;

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getTransactions({
        page,
        limit,
        status: status || undefined,
        corridor: corridor || undefined,
        search: search || undefined,
      });
      setTransactions(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load transactions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, status, corridor]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  const formatCurrency = (cents: number = 0) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  return (
    <div className="space-y-6">
      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E5E3F0] shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C87A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Transaction ID or Phone (+252...)"
            className="w-full pl-10 pr-4 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#462D81]"
          />
        </form>

        <div className="flex items-center space-x-2">
          {/* Corridor Filter */}
          <select
            value={corridor}
            onChange={(e) => {
              setCorridor(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-medium text-[#191626] focus:outline-none focus:ring-2 focus:ring-[#462D81]"
          >
            <option value="">All Corridors</option>
            <option value="ZAAD_EDAHAB">Zaad → eDahab</option>
            <option value="EDAHAB_ZAAD">eDahab → Zaad</option>
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-medium text-[#191626] focus:outline-none focus:ring-2 focus:ring-[#462D81]"
          >
            <option value="">All States</option>
            <option value="COMPLETED">Completed</option>
            <option value="PROCESSING">Processing</option>
            <option value="RECONCILIATION_REQUIRED">Reconciliation Required</option>
            <option value="FAILED">Failed</option>
            <option value="AWAITING_AUTHORIZATION">Awaiting Auth</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            onClick={fetchTransactions}
            className="p-2 border border-[#DDD9EB] hover:bg-[#FAF9FD] rounded-xl text-[#5C5677] transition-colors"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#462D81]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FD] text-[#6F55B5] uppercase font-semibold tracking-wider border-b border-[#E5E3F0]">
              <tr>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Sender MSISDN</th>
                <th className="py-3 px-4">Recipient MSISDN</th>
                <th className="py-3 px-4">Corridor</th>
                <th className="py-3 px-4">Sent Amount</th>
                <th className="py-3 px-4">Fee Charged</th>
                <th className="py-3 px-4">Recipient Gets</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEF7]">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#5C5677]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#462D81] mb-2" />
                    <span>Loading transactions...</span>
                  </td>
                </tr>
              ) : transactions.length > 0 ? (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-[#462D81]">
                      <Link to={`/transactions/${tx.id}`} className="hover:underline flex items-center space-x-1">
                        <span>{tx.id.substring(0, 8)}...</span>
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[#191626] font-medium">{tx.sourcePhone}</div>
                      <div className="text-[10px] text-[#5C5677] font-semibold">{tx.sourceWallet}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[#191626] font-medium">{tx.destinationPhone}</div>
                      <div className="text-[10px] text-[#5C5677] font-semibold">{tx.destinationWallet}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold">{tx.sourceWallet}</span> →{' '}
                      <span className="font-semibold">{tx.destinationWallet}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#191626]">
                      {formatCurrency(tx.sourceAmount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#5C5677]">
                      {formatCurrency(tx.feeAmount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-emerald-700">
                      {formatCurrency(tx.destinationAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="py-3.5 px-4 text-[#5C5677] whitespace-nowrap">
                      {new Date(tx.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/transactions/${tx.id}`}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg border border-[#DDD9EB] hover:bg-white text-[#462D81] font-medium hover:border-[#462D81] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        <span>Inspect</span>
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#5C5677]">
                    No transactions match the selected filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-[#FAF9FD] border-t border-[#F0EEF7] flex items-center justify-between text-xs text-[#5C5677]">
          <span>
            Showing <strong className="text-[#191626]">{transactions.length}</strong> of{' '}
            <strong className="text-[#191626]">{total}</strong> total transactions
          </span>
          <div className="flex items-center space-x-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 bg-white border border-[#DDD9EB] rounded-lg disabled:opacity-50 hover:bg-[#F8F7FC] transition-colors"
            >
              Previous
            </button>
            <span className="font-mono px-2">Page {page}</span>
            <button
              disabled={page * limit >= total}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 bg-white border border-[#DDD9EB] rounded-lg disabled:opacity-50 hover:bg-[#F8F7FC] transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
