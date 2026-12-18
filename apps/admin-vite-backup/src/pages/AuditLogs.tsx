import React, { useEffect, useState } from 'react';
import { History, RefreshCw, Shield, Code } from 'lucide-react';
import { adminApi } from '../services/api';
import { AuditEvent } from '../types';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AuditEvent | null>(null);
  const [page, setPage] = useState(1);
  const limit = 20;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAuditLogs({ page, limit });
      setLogs(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load audit logs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#191626]">Immutable Audit Trail</h3>
          <p className="text-xs text-[#5C5677] mt-0.5">
            Cryptographically sealed event log for regulatory compliance and operational security
          </p>
        </div>
        <button
          onClick={fetchLogs}
          className="p-2 border border-[#DDD9EB] hover:bg-[#FAF9FD] rounded-xl text-[#5C5677] transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#462D81]' : ''}`} />
        </button>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FD] text-[#6F55B5] uppercase font-semibold tracking-wider border-b border-[#E5E3F0]">
              <tr>
                <th className="py-3 px-4">Event ID</th>
                <th className="py-3 px-4">Action Code</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEF7]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5C5677]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#462D81] mb-2" />
                    <span>Loading audit records...</span>
                  </td>
                </tr>
              ) : logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-[#462D81]">
                      {log.id.substring(0, 8)}...
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#191626]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#5C5677]">
                      {log.entityType} ({log.entityId ? log.entityId.substring(0, 8) : 'N/A'})
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#191626]">{log.user?.email || log.user?.name || 'SYSTEM'}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#8C87A6]">
                      {log.ipAddress || '127.0.0.1'}
                    </td>
                    <td className="py-3.5 px-4 text-[#5C5677] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {log.metadata && (
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center px-2 py-1 rounded bg-[#FAF9FD] border border-[#DDD9EB] hover:border-[#462D81] text-[#462D81] text-[11px] font-mono"
                        >
                          <Code className="w-3 h-3 mr-1" />
                          <span>Inspect JSON</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5C5677]">
                    No audit records registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Payload Inspection Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-2xl max-w-xl w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-[#191626] font-mono">
                Audit Event: {selectedLog.action}
              </h4>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-xs font-semibold text-[#8C87A6] hover:text-[#191626]"
              >
                Close
              </button>
            </div>
            <pre className="bg-[#191626] text-[#A78BFA] p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-96">
              {JSON.stringify(JSON.parse(selectedLog.metadata || '{}'), null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
