import React from 'react';
import { TransactionStatus } from '../../types';

interface StatusBadgeProps {
  status: TransactionStatus | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getBadgeStyle = (s: string) => {
    switch (s) {
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10';
      case 'PROCESSING':
        return 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/10 animate-pulse';
      case 'AWAITING_AUTHORIZATION':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500/10';
      case 'QUOTED':
        return 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-500/10';
      case 'RECONCILIATION_REQUIRED':
        return 'bg-amber-50 text-amber-700 border-amber-300 ring-amber-500/20 font-bold';
      case 'FAILED':
        return 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10';
      case 'EXPIRED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      case 'CREATED':
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const formatStatus = (s: string) => {
    return s.replace(/_/g, ' ');
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ring-1 ring-inset ${getBadgeStyle(
        status
      )}`}
    >
      {formatStatus(status)}
    </span>
  );
};
