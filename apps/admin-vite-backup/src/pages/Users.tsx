import React, { useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Shield, RefreshCw } from 'lucide-react';
import { adminApi } from '../services/api';
import { User } from '../types';
import { useAuth } from '../context/AuthContext';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const { isSuperAdmin } = useAuth();
  const limit = 15;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getUsers({
        page,
        limit,
        role: role || undefined,
        search: search || undefined,
      });
      setUsers(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, role]);

  const handleStatusToggle = async (user: User) => {
    const newStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const confirm = window.confirm(
      `Are you sure you want to change status of ${user.phone} to ${newStatus}?`
    );
    if (!confirm) return;

    try {
      await adminApi.updateUserStatus(user.id, { status: newStatus });
      fetchUsers();
    } catch (err) {
      alert('Failed to update user status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E5E3F0] shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C87A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
            placeholder="Search customer phone (+252...) or name..."
            className="w-full pl-10 pr-4 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#462D81]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#FAF9FD] border border-[#DDD9EB] rounded-xl text-xs font-medium text-[#191626] focus:outline-none focus:ring-2 focus:ring-[#462D81]"
          >
            <option value="">All Roles</option>
            <option value="CUSTOMER">Customers</option>
            <option value="ADMIN">Admins</option>
            <option value="SUPER_ADMIN">Super Admins</option>
          </select>

          <button
            onClick={fetchUsers}
            className="p-2 border border-[#DDD9EB] hover:bg-[#FAF9FD] rounded-xl text-[#5C5677] transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#462D81]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-[#E5E3F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9FD] text-[#6F55B5] uppercase font-semibold tracking-wider border-b border-[#E5E3F0]">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Phone (MSISDN)</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Preferred Lang</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Registered Date</th>
                <th className="py-3 px-4 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEF7]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5C5677]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#462D81] mb-2" />
                    <span>Loading directory...</span>
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF9FD] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#191626]">{u.name || 'Unnamed Customer'}</div>
                      <div className="text-[10px] text-[#8C87A6] font-mono">{u.email || u.id.substring(0, 8)}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-[#462D81]">
                      {u.phone}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'ADMIN'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 uppercase font-mono font-semibold text-[#5C5677]">
                      {u.preferredLang}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#5C5677] whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {u.role !== 'SUPER_ADMIN' && (
                        <button
                          onClick={() => handleStatusToggle(u)}
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            u.status === 'ACTIVE'
                              ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {u.status === 'ACTIVE' ? (
                            <>
                              <UserX className="w-3.5 h-3.5 mr-1" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5 mr-1" />
                              Activate
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5C5677]">
                    No users found matching search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
