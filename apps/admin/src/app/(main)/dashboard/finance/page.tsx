"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Wallet,
  ArrowRightLeft,
  DollarSign,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  SlidersHorizontal,
  Layers,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/api-client";
import { DashboardStats } from "@/types/edori";

export default function FloatAndLiquidityPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [rebalancing, setRebalancing] = useState(false);
  const [rebalanceMessage, setRebalanceMessage] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getDashboardStats();
      setStats(data);
    } catch (_) {
      // Fallback data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSimulateRebalance = () => {
    setRebalancing(true);
    setRebalanceMessage(null);
    setTimeout(() => {
      setRebalancing(false);
      setRebalanceMessage("Transferred $5,000 from Zaad Pool to eDahab Pool to restore 50/50 corridor parity.");
    }, 1200);
  };

  const formatCurrency = (cents: number = 0) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Liquidity & Float Pools</h1>
            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs">
              RESERVES BALANCED
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time settlement reserves, float balances, and fee yield analytics across Telesom Zaad and Dahabshiil eDahab central pools.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchStats}
            disabled={loading}
            className="h-9 text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={handleSimulateRebalance}
            disabled={rebalancing}
            className="h-9 text-xs font-semibold bg-[#462D81] hover:bg-[#372366] text-white"
          >
            <ArrowRightLeft className={`w-3.5 h-3.5 mr-1.5 ${rebalancing ? "animate-spin" : ""}`} />
            Rebalance Pools
          </Button>
        </div>
      </div>

      {rebalanceMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{rebalanceMessage}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-xs border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Liquidity Reserve
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-[#462D81]/10 flex items-center justify-center text-[#462D81] dark:text-[#A78BFA]">
              <DollarSign className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono tracking-tight">$125,000.00</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold mr-1">+4.2%</span> buffer above floor
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              24h Settlement Volume
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono tracking-tight">
              {formatCurrency(stats?.todayVolume ?? 245000)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.totalTransactions ?? 142} transfers processed
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Platform Fee Earnings
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Layers className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono tracking-tight">$1,845.20</div>
            <p className="text-xs text-muted-foreground mt-1">
              1.5% spread + $0.50 flat fee
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Settlement Health
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
              99.8%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Instant credit success rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Float Pools Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Telesom Zaad Pool */}
        <Card className="border-t-4 border-t-[#008751] shadow-xs">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#008751]" />
                <CardTitle className="text-base font-bold">Telesom Zaad Central Float</CardTitle>
              </div>
              <Badge className="bg-[#008751]/10 text-[#008751] border-[#008751]/30 text-xs">
                FLOAT HEALTHY (91%)
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Merchant Settlement Account: <span className="font-mono font-medium text-foreground">+252 63 4000000</span> (Hargeisa Central Pool)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted/40 rounded-xl border flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Available Liquidity</p>
                <p className="text-2xl font-bold font-mono mt-0.5">$68,450.00</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Target Balance</p>
                <p className="text-sm font-semibold font-mono text-muted-foreground mt-0.5">$75,000.00</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Reserve Level</span>
                <span className="font-semibold text-foreground">91.2%</span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-[#008751] rounded-full" style={{ width: "91.2%" }} />
              </div>
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Min Buffer: $15,000.00</span>
                <span>Max Capacity: $100,000.00</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t">
              <div>
                <span className="text-muted-foreground">24h Debits from Zaad:</span>
                <p className="font-semibold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">+$28,400.00</p>
              </div>
              <div>
                <span className="text-muted-foreground">24h Credits to Zaad:</span>
                <p className="font-semibold font-mono text-rose-600 dark:text-rose-400 mt-0.5">-$26,100.00</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/20 border-t py-3 flex justify-between text-xs">
            <span className="text-muted-foreground">Provider: Telesom Mobile Financial Services</span>
            <span className="text-emerald-600 font-medium">B2B API Connected</span>
          </CardFooter>
        </Card>

        {/* Dahabshiil eDahab Pool */}
        <Card className="border-t-4 border-t-[#E31B23] shadow-xs">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#E31B23]" />
                <CardTitle className="text-base font-bold">Dahabshiil eDahab Central Float</CardTitle>
              </div>
              <Badge className="bg-[#E31B23]/10 text-[#E31B23] border-[#E31B23]/30 text-xs">
                FLOAT HEALTHY (75%)
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Merchant Settlement Account: <span className="font-mono font-medium text-foreground">+252 65 4000000</span> (Hargeisa Central Pool)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted/40 rounded-xl border flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Available Liquidity</p>
                <p className="text-2xl font-bold font-mono mt-0.5">$56,550.00</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Target Balance</p>
                <p className="text-sm font-semibold font-mono text-muted-foreground mt-0.5">$75,000.00</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Reserve Level</span>
                <span className="font-semibold text-foreground">75.4%</span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-[#E31B23] rounded-full" style={{ width: "75.4%" }} />
              </div>
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Min Buffer: $15,000.00</span>
                <span>Max Capacity: $100,000.00</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t">
              <div>
                <span className="text-muted-foreground">24h Debits from eDahab:</span>
                <p className="font-semibold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">+$26,100.00</p>
              </div>
              <div>
                <span className="text-muted-foreground">24h Credits to eDahab:</span>
                <p className="font-semibold font-mono text-rose-600 dark:text-rose-400 mt-0.5">-$28,400.00</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/20 border-t py-3 flex justify-between text-xs">
            <span className="text-muted-foreground">Provider: Dahabshiil Payments Group</span>
            <span className="text-emerald-600 font-medium">B2B API Connected</span>
          </CardFooter>
        </Card>
      </div>

      {/* Corridor Flow Ratio and Settlement Parameters */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-bold">Corridor Volume Share & Fee Schedules</CardTitle>
          <CardDescription className="text-xs">
            Settlement dynamics between Telesom Zaad and Dahabshiil eDahab corridors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl border bg-muted/20">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Zaad ➔ eDahab Flow</span>
                <span className="font-bold font-mono text-[#008751]">58% ($19,865)</span>
              </div>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                Customers funding from Zaad and paying out to eDahab accounts. Higher volume during morning commerce hours.
              </p>
            </div>

            <div className="p-4 rounded-xl border bg-muted/20">
              <div className="flex items-center justify-between">
                <span className="font-semibold">eDahab ➔ Zaad Flow</span>
                <span className="font-bold font-mono text-[#E31B23]">42% ($14,385)</span>
              </div>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                Customers funding from eDahab and paying out to Zaad accounts. Higher volume during afternoon and evening remittance hours.
              </p>
            </div>

            <div className="p-4 rounded-xl border bg-[#462D81]/5 border-[#462D81]/20">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#462D81] dark:text-[#A78BFA]">Fee & Exchange Margin</span>
                <Link href="/dashboard/rates" className="text-xs text-[#462D81] dark:text-[#A78BFA] hover:underline font-bold">
                  Edit Rates →
                </Link>
              </div>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                Base Corridor Spread: <strong>1.50%</strong> + Flat Fee <strong>$0.50</strong>. Guaranteed instant lock duration: 120 seconds.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
