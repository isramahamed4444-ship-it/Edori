import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Users,
  Percent,
  History,
  LifeBuoy,
  Settings,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout, isSuperAdmin } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
    { name: 'Users', path: '/users', icon: Users },
    { name: 'Corridor Rates', path: '/rates', icon: Percent },
    { name: 'Audit Logs', path: '/audit', icon: History },
    { name: 'Support Cases', path: '/support', icon: LifeBuoy },
    { name: 'Platform Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#E5E3F0] flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-[#F0EEF7]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#462D81] to-[#6F55B5] flex items-center justify-center text-white font-bold text-xl shadow-md shadow-[#462D81]/20">
            E
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#191626] font-mono">EDORI</h1>
            <p className="text-[11px] text-[#6F55B5] font-medium tracking-wide">Move Money. Simply.</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#462D81] text-white shadow-sm shadow-[#462D81]/25'
                    : 'text-[#5C5677] hover:bg-[#F8F7FC] hover:text-[#191626]'
                }`
              }
            >
              <Icon className="w-4 h-4 mr-3 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-[#F0EEF7] bg-[#FAF9FD]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[#EAE7F6] text-[#462D81] flex items-center justify-center font-bold text-xs flex-shrink-0">
              {user?.name?.[0] || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#191626] truncate">{user?.name || 'Administrator'}</p>
              <p className="text-[10px] text-[#6F55B5] truncate flex items-center font-mono">
                <ShieldCheck className="w-3 h-3 mr-1 inline" />
                {user?.role || 'ADMIN'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-rose-600 hover:bg-rose-50 border border-rose-100 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
