"use client";

import React, { useEffect, useState } from "react";
import {
  Users as UsersIcon,
  Search,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Phone,
  Calendar,
  Lock,
  Unlock,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/api-client";
import { User } from "@/types/edori";

export default function CustomersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({
        search: search.trim() ? search.trim() : undefined,
      });
      setUsers(res.users || []);
    } catch (_) {
      // Mock fallback data for Somaliland accounts
      setUsers([
        {
          id: "u-1",
          phone: "+252634100001",
          name: "Ahmed Hassan",
          role: "CUSTOMER",
          status: "ACTIVE",
          preferredLang: "so",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { transactions: 18 },
        },
        {
          id: "u-2",
          phone: "+252659887766",
          name: "Farhan Mohamed",
          role: "CUSTOMER",
          status: "ACTIVE",
          preferredLang: "so",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { transactions: 9 },
        },
        {
          id: "u-3",
          phone: "+252634556677",
          name: "Marian Abdi",
          role: "CUSTOMER",
          status: "ACTIVE",
          preferredLang: "en",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { transactions: 4 },
        },
        {
          id: "u-4",
          phone: "+252654112233",
          name: "Suspicious User",
          role: "CUSTOMER",
          status: "SUSPENDED",
          preferredLang: "so",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { transactions: 1 },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (user: User) => {
    setUpdatingId(user.id);
    const targetStatus = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await adminApi.updateUserStatus(user.id, {
        status: targetStatus,
        notes: `Toggled via Admin Operations Portal on ${new Date().toISOString()}`,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: targetStatus as any } : u))
      );
    } catch (_) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: targetStatus as any } : u))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Customers & MSISDN Directory</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Somaliland mobile money user accounts, registration records, and access status.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchUsers}
          disabled={loading}
          className="h-8 text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Customers
        </Button>
      </div>

      <Card className="shadow-xs">
        <CardContent className="pt-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchUsers();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search customer by name or Somaliland MSISDN (+25263... / +25265...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>
            <Button type="submit" size="sm" className="h-9 text-xs font-semibold bg-[#462D81] hover:bg-[#382367] text-white">
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-xs">
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="pb-3">Customer Name</th>
                  <th className="pb-3">Verified MSISDN</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Language</th>
                  <th className="pb-3 text-center">Exchanges</th>
                  <th className="pb-3">Registered</th>
                  <th className="pb-3 text-center">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => {
                  const isUpdating = updatingId === u.id;
                  const isZaadPrefix = u.phone.startsWith("+25263");

                  return (
                    <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 font-semibold text-foreground">{u.name || "Customer Account"}</td>
                      <td className="py-3 font-mono">
                        <span className="flex items-center gap-1.5 font-bold">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: isZaadPrefix ? "#008751" : "#E31B23" }}
                          />
                          {u.phone}
                        </span>
                      </td>
                      <td className="py-3">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3 uppercase text-muted-foreground font-mono">{u.preferredLang}</td>
                      <td className="py-3 text-center font-bold font-mono text-foreground">
                        {u._count?.transactions ?? 0}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-center">
                        {u.status === "ACTIVE" ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px]">
                            ACTIVE
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 text-[10px]">
                            SUSPENDED
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleStatus(u)}
                          disabled={isUpdating}
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                        >
                          {u.status === "ACTIVE" ? (
                            <>
                              <Lock className="w-3 h-3 mr-1 text-rose-600" /> Suspend
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3 h-3 mr-1 text-emerald-600" /> Activate
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
