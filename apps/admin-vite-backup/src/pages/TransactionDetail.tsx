import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  FileText,
  User,
} from 'lucide-react';
import { adminApi } from '../services/api';
import { Transaction } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';

export const TransactionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isSuperAdmin } = useAuth();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionNotes, setActionNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await adminApi.getTransaction(id);
      setTransaction(data);
    } catch (err) {
      console.error('Failed to load transaction details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleStatusOverride = async (newStatus: string) => {
    if (!id || !actionNotes.trim()) {
      alert('Please provide an operational justification note before applying manual state changes.');
      return;
    }
    setIsUpdating(true);
    setFeedback(null);
    try {
      await adminApi.updateTransactionStatus(id, {
        status: newStatus,
        notes: actionNotes,
      });
      setFeedback({ type: 'success', message: `Transaction state successfully updated to ${newStatus}.` });
      setActionNotes('');
      fetchDetail();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update transaction state.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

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
        <p className="text-sm font-medium text-[#5C5677]">Loading transaction detail & audit state...</p>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-[#E5E3F0] text-center max-w-md mx-auto">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-[#191626]">Transaction Not Found</h3>
        <p className="text-xs text-[#5C5677] mt-1 mb-4">No record found with ID: {id}</p>
        <Link
          to="/transactions"
          className="inline-flex items-center text-xs font-semibold text-[#462D81] hover:underline"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Ledger
        </Link>
      </div>
    );
  }

  const steps = [
    { key: 'CREATED', label: 'Intent Created' },
    { key: 'QUOTED', label: 'Rate Quoted' },
    { key: 'AWAITING_AUTHORIZATION', label: 'Awaiting Auth' },
    { key: 'PROCESSING', label: 'Settling' },
    { key: 'COMPLETED', label: 'Completed' },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Back Nav & Quick Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/transactions"
          className="inline-flex items-center text-xs font-semibold text-[#6F55B5] hover:text-[#462D81] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          <span>Back to Transactions</span>
        </Link>
        <div className="flex items-center space-x-2">
          <StatusBadge status={transaction.status} />
          {transaction.isDemo && (
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-50 text-amber-800 border border-amber-200">
              SIMULATED DEMO
            </span>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* State Machine Visualizer */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#6F55B5] mb-6">
          Lifecycle State Progression
        </h4>
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#F0EEF7] w-full -z-0"></div>
          {steps.map((s, index) => {
            const isCompleted =
              transaction.status === 'COMPLETED' ||
              (transaction.status !== 'FAILED' &&
                transaction.status !== 'CANCELLED' &&
                transaction.status !== 'EXPIRED' &&
                index <= 3);
            const isCurrent = transaction.status === s.key;

            return (
              <div key={s.key} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isCurrent
                      ? 'bg-[#462D81] text-white ring-4 ring-[#462D81]/15 scale-110'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border-2 border-[#DDD9EB] text-[#8C87A6]'
                  }`}
                >
                  {isCompleted && !isCurrent ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                </div>
                <span
                  className={`mt-2 text-[11px] font-medium ${
                    isCurrent ? 'text-[#462D81] font-bold' : 'text-[#5C5677]'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Source Leg */}
        <div className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0EEF7]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6F55B5]">
              Leg 1: Source Wallet Debit
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#191626]">
              {transaction.sourceWallet}
            </span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
              <span className="text-[#5C5677]">Customer MSISDN</span>
              <span className="font-mono font-semibold text-[#191626]">{transaction.sourcePhone}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
              <span className="text-[#5C5677]">Gross Sent Amount</span>
              <span className="font-mono font-bold text-base text-[#191626]">
                {formatCurrency(transaction.sourceAmount)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
              <span className="text-[#5C5677]">Exchange Fee Charged</span>
              <span className="font-mono font-medium text-rose-600">
                {formatCurrency(transaction.feeAmount)}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#5C5677]">Locked Exchange Rate</span>
              <span className="font-mono font-medium text-[#191626]">
                {(transaction.exchangeRate / 10000).toFixed(4)}
              </span>
            </div>
          </div>
        </div>

        {/* Destination Leg */}
        <div className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0EEF7]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6F55B5]">
              Leg 2: Destination Wallet Credit
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#191626]">
              {transaction.destinationWallet}
            </span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
              <span className="text-[#5C5677]">Recipient MSISDN</span>
              <span className="font-mono font-semibold text-[#191626]">{transaction.destinationPhone}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
              <span className="text-[#5C5677]">Net Credited Amount</span>
              <span className="font-mono font-bold text-base text-emerald-700">
                {formatCurrency(transaction.destinationAmount)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F8F7FC]">
              <span className="text-[#5C5677]">Provider Reference</span>
              <span className="font-mono text-[11px] text-[#5C5677]">
                {transaction.providerRef || 'N/A (Pending)'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#5C5677]">Settlement Timestamp</span>
              <span className="text-[#5C5677]">
                {transaction.completedAt
                  ? new Date(transaction.completedAt).toLocaleString()
                  : 'Pending Settlement'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Security & Idempotency Metadata */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E3F0] shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#6F55B5] mb-4">
          Cryptographic & Operational Parameters
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="bg-[#FAF9FD] p-3 rounded-xl border border-[#ECE9F5]">
            <span className="text-[10px] text-[#8C87A6] block uppercase mb-1">Idempotency Key</span>
            <span className="text-[#191626] break-all">{transaction.idempotencyKey}</span>
          </div>
          <div className="bg-[#FAF9FD] p-3 rounded-xl border border-[#ECE9F5]">
            <span className="text-[10px] text-[#8C87A6] block uppercase mb-1">Internal Reference ID</span>
            <span className="text-[#191626] break-all">{transaction.id}</span>
          </div>
          <div className="bg-[#FAF9FD] p-3 rounded-xl border border-[#ECE9F5]">
            <span className="text-[10px] text-[#8C87A6] block uppercase mb-1">Quote Expiration</span>
            <span className="text-[#191626]">
              {transaction.quoteExpiresAt
                ? new Date(transaction.quoteExpiresAt).toLocaleTimeString()
                : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Administrative Resolution Controls (Reconciliation) */}
      {(transaction.status === 'RECONCILIATION_REQUIRED' ||
        transaction.status === 'PROCESSING') && (
        <div className="bg-amber-50/70 border border-amber-200 p-6 rounded-2xl">
          <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm mb-2">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
            <span>Manual Operational Reconciliation Required</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed mb-4">
            This transaction encountered an inconclusive provider outcome. As a privileged operator, verify with the telecom partner's terminal before manually setting the definitive state.
          </p>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-amber-950 uppercase">
              Mandatory Operational Audit Reason
            </label>
            <textarea
              rows={2}
              value={actionNotes}
              onChange={(e) => setActionNotes(e.target.value)}
              placeholder="e.g. Telesom Zaad float debited, manual recipient credit verified via eDahab merchant portal ref #99281..."
              className="w-full p-3 bg-white border border-amber-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            <div className="flex items-center space-x-3 pt-2">
              <button
                disabled={isUpdating || !actionNotes.trim()}
                onClick={() => handleStatusOverride('COMPLETED')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm disabled:opacity-50 transition-colors"
              >
                Authoritatively Mark COMPLETED
              </button>
              <button
                disabled={isUpdating || !actionNotes.trim()}
                onClick={() => handleStatusOverride('FAILED')}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-sm disabled:opacity-50 transition-colors"
              >
                Mark FAILED (Void / Refund)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
