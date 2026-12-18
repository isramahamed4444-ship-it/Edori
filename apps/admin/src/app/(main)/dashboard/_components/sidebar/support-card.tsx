import Link from "next/link";

import { siX } from "simple-icons";

import { SimpleIcon } from "@/components/simple-icon";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SupportCard() {
  return (
    <Card size="sm" className="overflow-hidden shadow-none group-data-[collapsible=icon]:hidden border-primary/20 bg-primary/5">
      <CardHeader className="min-w-0 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <CardTitle className="truncate text-xs font-semibold text-foreground">
            Corridors Active
          </CardTitle>
        </div>
        <CardDescription className="line-clamp-2 text-xs mt-1 text-muted-foreground">
          Zaad ↔ eDahab settlement running in Demo Sandbox.
        </CardDescription>
        <Link
          href="/dashboard/rates"
          className="text-[11px] font-medium text-primary hover:underline mt-1.5 inline-block"
        >
          Manage Corridors →
        </Link>
      </CardHeader>
    </Card>
  );
}
