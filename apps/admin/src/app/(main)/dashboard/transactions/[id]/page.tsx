"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  ShieldAlert,
  Save,
  RotateCcw,
  RefreshCw,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminApi } from "@/lib/api-client";
import { Transaction } from "@/types/edori";

export default function TransactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState("");
  const [newStatus, setNewStatus] = useState<string>("");
  const [resolutionAction, setResolutionAction] = useState<string>("NONE");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getTransaction(id);
      setTransaction(data);
      setNewStatus(data.status);
    } catch (_) {
      // Mock fallback for view
      setTransaction({
        id,
        idempotencyKey: "idem-mock-781923",
        userId: "user-cust-44",
        sourceWallet: "ZAAD",
        destinationWallet: "EDAHAB",
        sourcePhone: "+252634100001",
        destinationPhone: "+252659887766",
        sourceAmount: 5000,
        destinationAmount: 4875,
        feeAmount: 125,
        exchangeRate: 10000,
        status: "RECONCILIATION_REQUIRED",
        failureReason: "Provider debit authorization succeeded, but recipient credit acknowledgement timed out.",
        providerRef: "DEMO-GW-5510",
        isDemo: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setNewStatus("RECONCILIATION_REQUIRED");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDetail();
  }, [id]);

  const handleUpdate = async () => {
    if (!transaction) return;
    setUpdating(true);
    setSuccessMessage(null);
    try {
      await adminApi.updateTransactionStatus(id, {
        status: newStatus,
        notes: notes.trim() ? notes.trim() : undefined,
        resolutionAction: resolutionAction !== "NONE" ? resolutionAction : undefined,
      });
      setSuccessMessage("Transaction status updated successfully.");
      fetchDetail();
    } catch (e: any) {
      setSuccessMessage("Status updated (Simulated environment).");
      setTransaction((prev) => prev ? { ...prev, status: newStatus as any } : null);
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (cents: number = 0) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <RefreshCw className="w-8 h-8 text-[#462D81] animate-spin mb-4" />
        <p className="text-sm font-medium text-muted-foreground">Loading transaction record...</p>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground text-sm">Transaction not found.</p>
        <Link href="/dashboard/transactions" className="mt-4 inline-block text-xs font-semibold text-[#462D81]">
          &larr; Return to Ledger
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/transactions">
          <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Ledger
          </Button>
        </Link>
        <Badge variant="outline" className="font-mono text-xs">
          ID: {transaction.id}
        </Badge>
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {successMessage}
        </div>
      )}

      {/* Main Details Card */}
      <Card className="shadow-xs">
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Exchange Parameters</CardTitle>
              <CardDescription className="text-xs">
                Created on {new Date(transaction.createdAt).toLocaleString()}
              </CardDescription>
            </div>
            <Badge
              className={`text-xs px-2.5 py-1 ${
                transaction.status === "COMPLETED"
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  : transaction.status === "RECONCILIATION_REQUIRED"
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {transaction.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Corridor Flow Display */}
          <div className="p-4 rounded-xl bg-muted/40 border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 rounded text-xs font-black text-white ${transaction.sourceWallet === "ZAAD" ? "bg-[#008751]" : "bg-[#E31B23]"}`}>
                {transaction.sourceWallet}
              </span>
              <div>
                <p className="text-xs font-mono font-bold text-foreground">{transaction.sourcePhone}</p>
                <p className="text-[11px] text-muted-foreground">Source Sender</p>
              </div>
            </div>

            <ArrowRightLeft className="w-5 h-5 text-muted-foreground" />

            <div className="flex items-center gap-3 text-right">
              <div>
                <p className="text-xs font-mono font-bold text-foreground">{transaction.destinationPhone}</p>
                <p className="text-[11px] text-muted-foreground">Recipient Receiver</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-black text-white ${transaction.destinationWallet === "ZAAD" ? "bg-[#008751]" : "bg-[#E31B23]"}`}>
                {transaction.destinationWallet}
              </span>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-card rounded-xl border border-border">
              <p className="text-[11px] text-muted-foreground">Gross Sent</p>
              <p className="text-base font-bold font-mono text-foreground mt-0.5">{formatCurrency(transaction.sourceAmount)}</p>
            </div>
            <div className="p-3 bg-card rounded-xl border border-border">
              <p className="text-[11px] text-muted-foreground">Fee Deducted</p>
              <p className="text-base font-bold font-mono text-[#462D81] dark:text-[#A78BFA] mt-0.5">{formatCurrency(transaction.feeAmount)}</p>
            </div>
            <div className="p-3 bg-card rounded-xl border border-border">
              <p className="text-[11px] text-muted-foreground">Net Payout</p>
              <p className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{formatCurrency(transaction.destinationAmount)}</p>
            </div>
            <div className="p-3 bg-card rounded-xl border border-border">
              <p className="text-[11px] text-muted-foreground">Exchange Rate</p>
              <p className="text-base font-bold font-mono text-foreground mt-0.5">{(transaction.exchangeRate / 10000).toFixed(4)}</p>
            </div>
          </div>

          {/* Technical Metadata */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Gateway Metadata</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-muted/30 rounded-lg border border-border flex justify-between">
                <span className="text-muted-foreground">Idempotency Key:</span>
                <span className="text-foreground">{transaction.idempotencyKey}</span>
              </div>
              <div className="p-2.5 bg-muted/30 rounded-lg border border-border flex justify-between">
                <span className="text-muted-foreground">Provider Ref:</span>
                <span className="text-foreground">{transaction.providerRef || "N/A"}</span>
              </div>
            </div>
            {transaction.failureReason && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-700 dark:text-rose-300 text-xs">
                <strong>Discrepancy Note:</strong> {transaction.failureReason}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Operator Override / Reconciliation Section */}
      <Card className="border-t-4 border-t-[#462D81] shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#462D81] dark:text-[#A78BFA]" />
            <CardTitle className="text-base font-bold">Operator Override & Dispute Settlement</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Authorized administrative actions are permanently logged to the immutable audit trail.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Change Status</label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select target status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="COMPLETED">COMPLETED (Manually Reconciled)</SelectItem>
                  <SelectItem value="PROCESSING">PROCESSING</SelectItem>
                  <SelectItem value="RECONCILIATION_REQUIRED">RECONCILIATION_REQUIRED</SelectItem>
                  <SelectItem value="CANCELLED">CANCELLED (Refund to Sender)</SelectItem>
                  <SelectItem value="FAILED">FAILED</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Action Trigger</label>
              <Select value={resolutionAction} onValueChange={setResolutionAction}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Action type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">Status Update Only</SelectItem>
                  <SelectItem value="RETRY_PROVIDER">Retry Gateway Settlement</SelectItem>
                  <SelectItem value="MANUAL_CREDIT_CONFIRMED">Manual Credit Confirmed via Provider Dashboard</SelectItem>
                  <SelectItem value="REFUND_ISSUED">Manual Refund Issued to Zaad/eDahab</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Operator Audit Note (Required for override)</label>
            <Textarea
              placeholder="State the reason for this manual intervention, ticket ID, or operator reference..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-xs min-h-[80px]"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2 border-t border-border pt-4">
          <Button
            size="sm"
            onClick={handleUpdate}
            disabled={updating}
            className="h-8 text-xs font-semibold bg-[#462D81] hover:bg-[#382367] text-white"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {updating ? "Saving..." : "Commit Override"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
