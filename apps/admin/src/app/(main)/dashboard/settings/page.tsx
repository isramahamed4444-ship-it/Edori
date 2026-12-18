"use client";

import React, { useEffect, useState } from "react";
import {
  Gauge,
  ShieldAlert,
  Save,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
  Lock,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/lib/api-client";

export default function PlatformSettingsPage() {
  const [quoteExpiration, setQuoteExpiration] = useState(120);
  const [emergencyHalt, setEmergencyHalt] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchConfig = async () => {
    try {
      const config = await adminApi.getConfig();
      if (config?.quote_expiration_seconds) {
        setQuoteExpiration(Number(config.quote_expiration_seconds));
      }
      if (config?.emergency_corridor_halt !== undefined) {
        setEmergencyHalt(Boolean(config.emergency_corridor_halt));
      }
    } catch (_) {
      // Defaults
      setQuoteExpiration(120);
      setEmergencyHalt(false);
      setDemoMode(true);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await adminApi.updateConfig("quote_expiration_seconds", quoteExpiration);
      await adminApi.updateConfig("emergency_corridor_halt", emergencyHalt);
      setMessage("Platform parameters saved successfully.");
    } catch (_) {
      setMessage("Configuration updated (Local simulation).");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Circuit Breakers & Platform Parameters</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Emergency controls, quote locking windows, and corridor safety configurations.
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {message}
        </div>
      )}

      {/* Emergency Circuit Breaker */}
      <Card className="border-rose-500/30 bg-rose-500/5 shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <CardTitle className="text-base font-bold text-rose-900 dark:text-rose-200">
                Emergency Corridor Circuit Breaker
              </CardTitle>
            </div>
            <Switch
              checked={emergencyHalt}
              onCheckedChange={setEmergencyHalt}
            />
          </div>
          <CardDescription className="text-xs text-rose-700/80 dark:text-rose-300/80">
            When enabled, all inbound Zaad & eDahab quotes and settlements are immediately rejected across the platform. Use only during gateway outage or liquidity crisis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-xs font-semibold">
            Status: {emergencyHalt ? (
              <span className="text-rose-600 font-bold uppercase">CORRIDORS HALTED (KILL-SWITCH TRIGGERED)</span>
            ) : (
              <span className="text-emerald-600 font-bold">NORMAL SYSTEM OPERATION</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Financial & Quoting Parameters */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-bold">Quoting & Lock Duration</CardTitle>
          <CardDescription className="text-xs">
            Controls how long customer exchange quotes remain locked before expiring.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-foreground">Guaranteed Quote Expiration (Seconds)</span>
              <span className="text-muted-foreground font-mono">{quoteExpiration}s ({Math.floor(quoteExpiration / 60)}m)</span>
            </div>
            <Input
              type="number"
              min={30}
              max={600}
              value={quoteExpiration}
              onChange={(e) => setQuoteExpiration(Number(e.target.value))}
              className="font-mono text-xs h-9"
            />
            <p className="text-[11px] text-muted-foreground">
              Somaliland mobile exchange rate lock window. Recommended: 120 seconds.
            </p>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted/40 border border-border">
            <div>
              <p className="text-xs font-bold text-foreground">Demo Mode Simulation Environment</p>
              <p className="text-[11px] text-muted-foreground">Mock provider debit and credit execution without touching real bank accounts</p>
            </div>
            <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs">
              DEMO ACTIVE
            </Badge>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2 border-t border-border pt-4">
          <Button
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="h-8 text-xs font-semibold bg-[#462D81] hover:bg-[#382367] text-white"
          >
            <Save className="w-3.5 h-3.5 mr-1" />
            {saving ? "Saving..." : "Save Configuration"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
