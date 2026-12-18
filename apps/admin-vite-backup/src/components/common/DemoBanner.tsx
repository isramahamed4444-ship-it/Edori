import React from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

export const DemoBanner: React.FC = () => {
  return (
    <div className="bg-amber-500 text-amber-950 px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-amber-600/20 select-none shadow-sm z-50 sticky top-0">
      <div className="flex items-center space-x-2">
        <AlertTriangle className="w-4 h-4 text-amber-900 animate-pulse flex-shrink-0" />
        <span>
          <strong className="tracking-wider uppercase">Simulated Demonstration Environment</strong> — All transactions, balances, and telecom debit/credits are strictly simulated. No real money is moved.
        </span>
      </div>
      <div className="hidden sm:flex items-center space-x-1.5 bg-amber-600/30 px-2 py-0.5 rounded text-[11px] font-mono">
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>DEMO ADAPTER ACTIVE</span>
      </div>
    </div>
  );
};
