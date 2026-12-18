"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Save,
  Send,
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
import { SupportCase } from "@/types/edori";

export default function SupportDeskPage() {
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState<SupportCase | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [caseStatus, setCaseStatus] = useState("RESOLVED");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSupportCases();
      setCases(res.cases || []);
    } catch (_) {
      // Mock fallback cases
      setCases([
        {
          id: "ticket-101",
          userId: "user-1",
          user: { name: "Ahmed Hassan", phone: "+252634100001" },
          subject: "Zaad transfer of $50 delayed credit",
          description: "I initiated a swap from Zaad to eDahab. My Zaad was deducted $50 but my recipient has not received the Dahabshiil SMS confirmation.",
          status: "OPEN",
          priority: "HIGH",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "ticket-102",
          userId: "user-2",
          user: { name: "Farhan Mohamed", phone: "+252659887766" },
          subject: "Inquiry on corridor limits for business account",
          description: "Hello, we need to exchange $4,000 from eDahab to Zaad for merchant settlement. Is this within the single transfer limit?",
          status: "RESOLVED",
          priority: "MEDIUM",
          adminNotes: "Customer notified that the limit is $5,000 per corridor transaction.",
          resolvedAt: new Date().toISOString(),
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleSelectCase = (c: SupportCase) => {
    setSelectedCase(c);
    setAdminNotes(c.adminNotes || "");
    setCaseStatus(c.status);
    setMessage(null);
  };

  const handleUpdateCase = async () => {
    if (!selectedCase) return;
    setSaving(true);
    setMessage(null);
    try {
      await adminApi.updateSupportCase(selectedCase.id, {
        status: caseStatus,
        adminNotes: adminNotes.trim(),
      });
      setMessage("Support ticket updated and logged.");
      setCases((prev) =>
        prev.map((c) =>
          c.id === selectedCase.id ? { ...c, status: caseStatus as any, adminNotes: adminNotes.trim() } : c
        )
      );
    } catch (_) {
      setMessage("Support ticket updated (Local simulation).");
      setCases((prev) =>
        prev.map((c) =>
          c.id === selectedCase.id ? { ...c, status: caseStatus as any, adminNotes: adminNotes.trim() } : c
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Support Desk & Dispute Resolutions</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Customer inquiries and transfer dispute tickets submitted via customer mobile application.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchCases}
          disabled={loading}
          className="h-8 text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          Reload Tickets
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket List */}
        <div className="lg:col-span-1 space-y-3">
          <Card className="shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold">Open Inquiries & Disputes ({cases.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-3 pt-0">
              {cases.map((c) => {
                const isSelected = selectedCase?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => handleSelectCase(c)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#462D81]/10 border-[#462D81] text-foreground"
                        : "bg-card border-border hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <Badge
                        className={`text-[10px] px-1.5 py-0 ${
                          c.status === "OPEN"
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        }`}
                      >
                        {c.status}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="font-bold text-foreground line-clamp-1">{c.subject}</p>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                      {c.user?.phone || c.userId}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Selected Ticket Detail & Response Box */}
        <div className="lg:col-span-2">
          {selectedCase ? (
            <Card className="shadow-xs">
              <CardHeader className="border-b border-border pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">{selectedCase.subject}</CardTitle>
                    <CardDescription className="text-xs font-mono mt-0.5">
                      Customer: {selectedCase.user?.name} ({selectedCase.user?.phone})
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {selectedCase.id}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                {message && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> {message}
                  </div>
                )}

                <div className="p-3.5 bg-muted/40 rounded-xl border border-border space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Customer Inquiry / Dispute Statement:</p>
                  <p className="text-xs text-foreground leading-relaxed">{selectedCase.description}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">Update Resolution Status</label>
                  <Select value={caseStatus} onValueChange={setCaseStatus}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Ticket status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">OPEN (Under investigation)</SelectItem>
                      <SelectItem value="IN_PROGRESS">IN_PROGRESS (Contacting Provider Gateway)</SelectItem>
                      <SelectItem value="RESOLVED">RESOLVED (Customer notified & balanced)</SelectItem>
                      <SelectItem value="CLOSED">CLOSED</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">Operations Desk Notes & Action Taken</label>
                  <Textarea
                    placeholder="Enter reconciliation action, provider dispute reference, or response notes..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="text-xs min-h-[100px]"
                  />
                </div>
              </CardContent>

              <CardFooter className="flex justify-end gap-2 border-t border-border pt-4">
                <Button
                  size="sm"
                  onClick={handleUpdateCase}
                  disabled={saving}
                  className="h-8 text-xs font-semibold bg-[#462D81] hover:bg-[#382367] text-white"
                >
                  <Save className="w-3.5 h-3.5 mr-1" />
                  {saving ? "Saving..." : "Save Resolution"}
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <Card className="shadow-xs border-dashed text-center py-16">
              <CardContent>
                <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-sm font-semibold text-foreground">No Ticket Selected</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Select a support inquiry or dispute from the list to review details and document resolution.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
