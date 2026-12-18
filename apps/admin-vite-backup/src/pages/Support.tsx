import React, { useEffect, useState } from 'react';
import { LifeBuoy, RefreshCw, MessageSquare } from 'lucide-react';
import { adminApi } from '../services/api';
import { SupportCase } from '../types';

export const SupportPage: React.FC = () => {
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const limit = 15;

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getSupportCases({ page, limit, status: status || undefined });
      setCases(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load support cases', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [page, status]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await adminApi.updateSupportCase(id, { status: newStatus });
      fetchCases();
    } catch (err) {
      alert('Failed to update case status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#191626]">Customer Inquiries & Dispute Tickets</h3>
          <p className="text-xs text-[#5C5677] mt-0.5">
            Resolve mobile wallet exchange disputes and customer service inquiries
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 bg-white border border-[#DDD9EB] rounded-xl text-xs font-medium"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <button
            onClick={fetchCases}
            className="p-2 border border-[#DDD9EB] hover:bg-[#FAF9FD] rounded-xl text-[#5C5677]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#462D81]' : ''}`} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FD] text-[#6F55B5] uppercase font-semibold tracking-wider border-b border-[#E5E3F0]">
              <tr>
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Customer Phone</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEF7]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5C5677]">
                    Loading support cases...
                  </td>
                </tr>
              ) : cases.length > 0 ? (
                cases.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF9FD]">
                    <td className="py-3.5 px-4 font-mono font-medium text-[#462D81]">
                      {c.id.substring(0, 8)}...
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold">
                      {c.user?.phone || 'Customer'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#191626]">{c.subject}</div>
                      <div className="text-[11px] text-[#5C5677] line-clamp-1">{c.description}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        {c.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#462D81]">
                      {c.status}
                    </td>
                    <td className="py-3.5 px-4 text-[#5C5677]">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {c.status !== 'RESOLVED' && (
                        <button
                          onClick={() => handleStatusChange(c.id, 'RESOLVED')}
                          className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 font-medium"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5C5677]">
                    No support cases pending.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
