import Link from "next/link";

import { Command } from "lucide-react";
import type { Metadata } from "next";

import { LoginForm } from "../../_components/login-form";
import { GoogleButton } from "../../_components/social-auth/google-button";

export const metadata: Metadata = {
  title: "EDORI Operations — Admin Portal Login",
  description: "Operations and settlement ledger access for EDORI mobile money corridor.",
  alternates: {
    canonical: "/auth/v1/login",
  },
};

export default function LoginV1() {
  return (
    <div className="flex h-dvh">
      <div className="bg-[#462D81] hidden lg:block lg:w-2/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#462D81] via-[#352066] to-[#1F123D]" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
              <span className="font-bold text-lg text-emerald-400">E</span>
            </div>
            <div>
              <div className="font-bold tracking-tight text-lg">EDORI</div>
              <div className="text-xs text-white/70">Mobile Money Gateway</div>
            </div>
          </div>

          <div className="space-y-4 max-w-sm">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Somaliland Settlement Engine
            </div>
            <h1 className="text-3xl font-bold tracking-tight leading-snug">
              Instant Zaad ↔ eDahab Corridor Settlement
            </h1>
            <p className="text-white/80 text-sm leading-relaxed">
              Real-time reconciliation, corridor liquidity monitoring, dispute desk, and transaction ledger.
            </p>
          </div>

          <div className="text-xs text-white/50 border-t border-white/10 pt-4">
            Authorized Personnel Only · Demo Sandbox Environment
          </div>
        </div>
      </div>

      <div className="bg-background flex w-full items-center justify-center p-8 lg:w-3/5">
        <div className="w-full max-w-md space-y-8 py-12">
          <div className="space-y-2 text-left">
            <h2 className="text-2xl font-bold tracking-tight">Operations Portal Login</h2>
            <p className="text-muted-foreground text-sm">
              Enter your credentials to access the EDORI command center.
            </p>
          </div>
          <LoginForm />
          <div className="text-xs text-muted-foreground text-center border-t pt-4">
            Protected by Edori Multi-Factor & Audit Security Controls
          </div>
        </div>
      </div>
    </div>
  );
}
