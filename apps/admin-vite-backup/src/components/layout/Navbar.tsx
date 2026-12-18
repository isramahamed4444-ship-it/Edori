import React from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface NavbarProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onRefresh, isRefreshing }) => {
  const location = useLocation();

  const getPageTitle = (path: string) => {
    if (path === '/') return 'Operational Overview';
    if (path.startsWith('/transactions/')) return 'Transaction Timeline & Detail';
    if (path.startsWith('/transactions')) return 'Exchange Transactions Ledger';
    if (path.startsWith('/users')) return 'Customer Directory & Access Control';
    if (path.startsWith('/rates')) return 'Corridor Pricing & Fee Schedule';
    if (path.startsWith('/audit')) return 'Immutable Security Audit Trail';
    if (path.startsWith('/support')) return 'Dispute Resolution & Customer Support';
    if (path.startsWith('/settings')) return 'Platform Parameters & Limits';
    return 'Admin Console';
  };

  return (
    <header className="h-16 bg-white border-b border-[#E5E3F0] px-6 flex items-center justify-between z-10 sticky top-[33px]">
      <div className="flex items-center space-x-4">
        <h2 className="text-lg font-bold text-[#191626] tracking-tight">{getPageTitle(location.pathname)}</h2>
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          API v1.0 ONLINE
        </span>
      </div>

      <div className="flex items-center space-x-3">
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 text-[#5C5677] hover:text-[#191626] hover:bg-[#F8F7FC] rounded-lg transition-colors border border-transparent hover:border-[#E5E3F0]"
            title="Refresh current data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#462D81]' : ''}`} />
          </button>
        )}
        <div className="relative">
          <button className="p-2 text-[#5C5677] hover:text-[#191626] hover:bg-[#F8F7FC] rounded-lg transition-colors border border-transparent hover:border-[#E5E3F0]">
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
