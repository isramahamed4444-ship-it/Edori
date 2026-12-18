"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  SlidersHorizontal,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminApi } from "@/lib/api-client";
import { Transaction } from "@/types/edori";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [corridorFilter, setCorridorFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getTransactions({
        page,
        limit: 15,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        corridor: corridorFilter === "ALL" ? undefined : corridorFilter,
        search: search.trim() ? search.trim() : undefined,
      });
      setTransactions(res.transactions || []);
      setTotalPages(res.pagination?.pages || 1);
    } catch (_) {
      // Mock sample transactions for resilience if API is offline
      setTransactions([
        {
          id: "tx-demo-1001",
          idempotencyKey: "idem-1001",
          userId: "user-1",
          sourceWallet: "ZAAD",
          destinationWallet: "EDAHAB",
          sourcePhone: "+252634100001",
          destinationPhone: "+252659887766",
          sourceAmount: 5000,
          destinationAmount: 4875,
          feeAmount: 125,
          exchangeRate: 10000,
          status: "COMPLETED",
          providerRef: "DEMO-TX-101",
          isDemo: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "tx-demo-1002",
          idempotencyKey: "idem-1002",
          userId: "user-2",
          sourceWallet: "EDAHAB",
          destinationWallet: "ZAAD",
          sourcePhone: "+252654321098",
          destinationPhone: "+252634112233",
          sourceAmount: 10000,
          destinationAmount: 9800,
          feeAmount: 200,
          exchangeRate: 10000,
          status: "RECONCILIATION_REQUIRED",
          failureReason: "Provider debit succeeded but credit timed out",
          isDemo: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "tx-demo-1003",
          idempotencyKey: "idem-1003",
          userId: "user-3",
          sourceWallet: "ZAAD",
          destinationWallet: "EDAHAB",
          sourcePhone: "+252634990011",
          destinationPhone: "+252659332211",
          sourceAmount: 2500,
          destinationAmount: 2412,
          feeAmount: 88,
          exchangeRate: 10000,
          status: "COMPLETED",
          providerRef: "DEMO-TX-103",
          isDemo: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, statusFilter, corridorFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  const formatCurrency = (cents: number = 0) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-medium">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Completed
          </Badge>
        );
      case "PROCESSING":
        return (
          <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 font-medium">
            <Clock className="w-3 h-3 mr-1 animate-spin" /> Processing
          </Badge>
        );
      case "RECONCILIATION_REQUIRED":
        return (
          <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 font-medium">
            <AlertTriangle className="w-3 h-3 mr-1" /> Reconcile
          </Badge>
        );
      case "FAILED":
      default:
        return (
          <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 font-medium">
            <XCircle className="w-3 h-3 mr-1" /> Failed
          </Badge>
        );
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Transactions Ledger</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time audit log of all Zaad & eDahab mobile money exchange operations.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchTransactions}
          disabled={loading}
          className="h-8 text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Ledger
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="shadow-xs">
        <CardContent className="pt-6">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by MSISDN (+252...), Transaction ID, or Reference..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setPage(1); }}>
                <SelectTrigger className="h-9 text-xs w-[160px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="PROCESSING">Processing</SelectItem>
                  <SelectItem value="RECONCILIATION_REQUIRED">Needs Reconciliation</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={corridorFilter} onValueChange={(val) => { setCorridorFilter(val); setPage(1); }}>
                <SelectTrigger className="h-9 text-xs w-[170px]">
                  <SelectValue placeholder="Corridor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Corridors</SelectItem>
                  <SelectItem value="ZAAD_TO_EDAHAB">Zaad &rarr; eDahab</SelectItem>
                  <SelectItem value="EDAHAB_TO_ZAAD">eDahab &rarr; Zaad</SelectItem>
                </SelectContent>
              </Select>

              <Button type="submit" size="sm" className="h-9 text-xs font-semibold bg-[#462D81] hover:bg-[#382367] text-white">
                Filter
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-xs">
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="pb-3">Timestamp</th>
                  <th className="pb-3">Transaction ID</th>
                  <th className="pb-3">Corridor</th>
                  <th className="pb-3">Source MSISDN</th>
                  <th className="pb-3">Recipient MSISDN</th>
                  <th className="pb-3 text-right">Gross Sent</th>
                  <th className="pb-3 text-right">Fee</th>
                  <th className="pb-3 text-right">Net Credited</th>
                  <th className="pb-3 text-center">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-muted-foreground">
                      No transactions matching the criteria.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 text-muted-foreground whitespace-nowrap">
                        {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 font-mono font-medium">
                        <Link href={`/dashboard/transactions/${tx.id}`} className="text-[#462D81] dark:text-[#A78BFA] hover:underline font-semibold">
                          {tx.id.substring(0, 12)}...
                        </Link>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className={tx.sourceWallet === "ZAAD" ? "text-[#008751]" : "text-[#E31B23]"}>
                            {tx.sourceWallet}
                          </span>
                          <ArrowRightLeft className="w-3 h-3 text-muted-foreground" />
                          <span className={tx.destinationWallet === "ZAAD" ? "text-[#008751]" : "text-[#E31B23]"}>
                            {tx.destinationWallet}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-muted-foreground">{tx.sourcePhone}</td>
                      <td className="py-3 font-mono text-muted-foreground">{tx.destinationPhone}</td>
                      <td className="py-3 text-right font-mono font-bold">{formatCurrency(tx.sourceAmount)}</td>
                      <td className="py-3 text-right font-mono text-muted-foreground">{formatCurrency(tx.feeAmount)}</td>
                      <td className="py-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(tx.destinationAmount)}
                      </td>
                      <td className="py-3 text-center">{getStatusBadge(tx.status)}</td>
                      <td className="py-3 text-right">
                        <Link href={`/dashboard/transactions/${tx.id}`}>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-[#462D81] dark:text-[#A78BFA]">
                            Review <ExternalLink className="w-3 h-3 ml-1" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-border pt-4 mt-4">
            <p className="text-xs text-muted-foreground">
              Page <span className="font-semibold text-foreground">{page}</span> of <span className="font-semibold text-foreground">{totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="h-8 text-xs"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="h-8 text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
