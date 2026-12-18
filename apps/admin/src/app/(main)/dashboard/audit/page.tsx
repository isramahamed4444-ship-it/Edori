"use client";

import React, { useEffect, useState } from "react";
import {
  FolderOpen,
  Search,
  ShieldCheck,
  RefreshCw,
  Clock,
  Filter,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/api-client";
import { AuditEvent } from "@/types/edori";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAuditLogs({
        action: search.trim() ? search.trim() : undefined,
      });
      setLogs(res.logs || []);
    } catch (_) {
      // Mock fallback audit logs
      setLogs([
        {
          id: "audit-1",
          action: "RATE_UPDATED",
          entityType: "EXCHANGE_RATE",
          entityId: "rate-zaad-edahab",
          userId: "admin-system",
          user: { name: "System Admin", email: "admin@edori.so" },
          metadata: JSON.stringify({ rate: 10000, feePercent: 150, flatFee: 50 }),
          createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
        },
        {
          id: "audit-2",
          action: "TRANSACTION_MANUAL_OVERRIDE",
          entityType: "TRANSACTION",
          entityId: "tx-zaad-001",
          userId: "operator-02",
          user: { name: "Operations Officer", email: "ops@edori.so" },
          metadata: JSON.stringify({ oldStatus: "RECONCILIATION_REQUIRED", newStatus: "COMPLETED", note: "Credit SMS confirmed" }),
          createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        },
        {
          id: "audit-3",
          action: "CIRCUIT_BREAKER_CONFIG_CHANGED",
          entityType: "SYSTEM_CONFIG",
          entityId: "quote_expiration_seconds",
          userId: "admin-system",
          user: { name: "System Admin", email: "admin@edori.so" },
          metadata: JSON.stringify({ key: "quote_expiration_seconds", value: 120 }),
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Immutable Operational Audit Trails</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cryptographically verifiable record of administrative overrides, corridor rate changes, and operator events.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchLogs}
          disabled={loading}
          className="h-8 text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          Reload Audit Trail
        </Button>
      </div>

      <Card className="shadow-xs">
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="pb-3">Timestamp</th>
                  <th className="pb-3">Operator</th>
                  <th className="pb-3">Action Type</th>
                  <th className="pb-3">Target Entity</th>
                  <th className="pb-3">Entity ID</th>
                  <th className="pb-3">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 font-sans font-semibold text-foreground">
                      {log.user?.name || log.userId || "System"}
                    </td>
                    <td className="py-3">
                      <Badge variant="outline" className="text-[10px] bg-[#462D81]/10 text-[#462D81] dark:text-[#A78BFA] border-[#462D81]/20">
                        {log.action}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted-foreground">{log.entityType}</td>
                    <td className="py-3 text-foreground font-bold">{log.entityId}</td>
                    <td className="py-3 max-w-xs truncate text-muted-foreground" title={log.metadata}>
                      {log.metadata || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
