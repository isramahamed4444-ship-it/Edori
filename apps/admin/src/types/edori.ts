export type Role = 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';
export type WalletType = 'ZAAD' | 'EDAHAB';

export type TransactionStatus =
  | 'CREATED'
  | 'QUOTED'
  | 'AWAITING_AUTHORIZATION'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'RECONCILIATION_REQUIRED';

export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface User {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  role: Role;
  status: UserStatus;
  preferredLang: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    transactions: number;
  };
}

export interface Transaction {
  id: string;
  idempotencyKey: string;
  userId: string;
  user?: {
    name?: string;
    phone: string;
  };
  sourceWallet: WalletType;
  destinationWallet: WalletType;
  sourcePhone: string;
  destinationPhone: string;
  sourceAmount: number; // in cents
  destinationAmount: number; // in cents
  feeAmount: number; // in cents
  exchangeRate: number; // Rate * 10000
  status: TransactionStatus;
  quoteExpiresAt?: string;
  completedAt?: string;
  failureReason?: string;
  providerRef?: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeRate {
  id: string;
  sourceWallet: WalletType;
  destWallet: WalletType;
  rate: number; // Rate * 10000
  feePercent: number; // Basis points (150 = 1.5%)
  flatFee: number; // Minor units (cents)
  minAmount: number; // Minor units (cents)
  maxAmount: number; // Minor units (cents)
  isActive: boolean;
  updatedBy?: string;
  updatedAt: string;
}

export interface AuditEvent {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  userId?: string;
  user?: {
    name?: string;
    email?: string;
  };
  transactionId?: string;
  metadata?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface SupportCase {
  id: string;
  userId: string;
  user?: {
    name?: string;
    phone: string;
  };
  subject: string;
  description: string;
  status: CaseStatus;
  priority: Priority;
  adminNotes?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  todayVolume: number; // cents
  todayTransactions: number;
  completedToday: number;
  failedToday: number;
  reconciliationRequired: number;
  totalVolume: number;
  totalTransactions: number;
  activeUsers: number;
  rates: ExchangeRate[];
  isDemo: boolean;
  recentTransactions: Transaction[];
  corridorBreakdown: {
    zaadToEdahab: { count: number; volume: number };
    edahabToZaad: { count: number; volume: number };
  };
}
