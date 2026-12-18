import { DashboardStats, Transaction, User, ExchangeRate, AuditEvent, SupportCase } from "@/types/edori";

const API_BASE = "/api";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("edori_admin_token") : null;
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("edori_admin_token");
    localStorage.removeItem("edori_admin_user");
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const adminApi = {
  // Auth
  login: async (credentials: { email?: string; phone?: string; password?: string }) => {
    return request<{ accessToken: string; user: User }>("/auth/admin-login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    const raw: any = await request<any>("/admin/dashboard");
    if (raw && raw.stats) {
      return {
        todayVolume: raw.stats.todayVolume ?? raw.stats.totalVolume ?? 0,
        todayTransactions: raw.stats.todayTransactions ?? raw.stats.totalTransactions ?? 0,
        completedToday: raw.stats.completedTransactions ?? 0,
        failedToday: raw.stats.failedTransactions ?? 0,
        reconciliationRequired: raw.stats.pendingTransactions ?? 0,
        totalVolume: raw.stats.totalVolume ?? 0,
        totalTransactions: raw.stats.totalTransactions ?? 0,
        activeUsers: raw.stats.totalUsers ?? 0,
        rates: raw.rates || [],
        isDemo: Boolean(raw.demoMode),
        recentTransactions: (raw.recentTransactions || []).map((t: any) => ({
          id: t.id,
          idempotencyKey: t.idempotencyKey || t.id,
          userId: t.userId || "user-demo",
          sourceWallet: t.sourceWallet,
          destinationWallet: t.destinationWallet,
          sourcePhone: t.sourcePhone || "+252634100001",
          destinationPhone: t.destinationPhone || "+252659887766",
          sourceAmount: t.sourceAmount ?? Math.round(parseFloat(t.displaySourceAmount || "0") * 100),
          destinationAmount: t.destinationAmount ?? Math.round(parseFloat(t.displaySourceAmount || "0") * 98),
          feeAmount: t.feeAmount ?? 200,
          exchangeRate: 10000,
          status: t.status,
          providerRef: t.providerRef || "DEMO-REF",
          isDemo: t.isDemo ?? true,
          createdAt: t.createdAt || new Date().toISOString(),
          updatedAt: t.updatedAt || new Date().toISOString(),
          user: t.user || { name: t.userName, phone: "" },
        })),
        corridorBreakdown: raw.corridorBreakdown || {
          zaadToEdahab: {
            count: Math.ceil((raw.stats.totalTransactions || 1) * 0.6),
            volume: Math.ceil((raw.stats.totalVolume || 0) * 0.6),
          },
          edahabToZaad: {
            count: Math.floor((raw.stats.totalTransactions || 1) * 0.4),
            volume: Math.floor((raw.stats.totalVolume || 0) * 0.4),
          },
        },
      };
    }
    return raw;
  },

  // Transactions
  getTransactions: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    corridor?: string;
    search?: string;
  }): Promise<{ transactions: Transaction[]; pagination: { page: number; limit: number; total: number; pages: number } }> => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.status) query.set("status", params.status);
    if (params?.corridor) query.set("corridor", params.corridor);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return request(`/admin/transactions${qs}`);
  },

  getTransaction: async (id: string): Promise<Transaction> => {
    return request<Transaction>(`/admin/transactions/${id}`);
  },

  updateTransactionStatus: async (
    id: string,
    data: { status: string; notes?: string; resolutionAction?: string }
  ): Promise<Transaction> => {
    return request<Transaction>(`/admin/transactions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  // Users
  getUsers: async (params?: { page?: number; limit?: number; role?: string; search?: string }): Promise<{ users: User[]; total: number }> => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.role) query.set("role", params.role);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return request(`/admin/users${qs}`);
  },

  updateUserStatus: async (id: string, data: { status: string; notes?: string }): Promise<User> => {
    return request<User>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  // Exchange Rates
  getRates: async (): Promise<ExchangeRate[]> => {
    return request<ExchangeRate[]>("/admin/rates");
  },

  updateRate: async (id: string, data: Partial<ExchangeRate>): Promise<ExchangeRate> => {
    return request<ExchangeRate>(`/admin/rates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // Audit Logs
  getAuditLogs: async (params?: { page?: number; limit?: number; action?: string; entityType?: string }): Promise<{ logs: AuditEvent[]; total: number }> => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.action) query.set("action", params.action);
    if (params?.entityType) query.set("entityType", params.entityType);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return request(`/admin/audit${qs}`);
  },

  // Support
  getSupportCases: async (params?: { page?: number; limit?: number; status?: string }): Promise<{ cases: SupportCase[]; total: number }> => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.status) query.set("status", params.status);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return request(`/admin/support${qs}`);
  },

  updateSupportCase: async (id: string, data: { status: string; adminNotes?: string }): Promise<SupportCase> => {
    return request<SupportCase>(`/admin/support/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  // Config
  getConfig: async (): Promise<Record<string, any>> => {
    return request<Record<string, any>>("/admin/config");
  },

  updateConfig: async (key: string, value: any): Promise<any> => {
    return request<any>(`/admin/config/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    });
  },
};
