// Wallet types
export const WALLET_TYPES = ['ZAAD', 'EDAHAB'] as const;
export type WalletType = (typeof WALLET_TYPES)[number];

// User roles
export const USER_ROLES = ['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

// User statuses
export const USER_STATUSES = ['ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

// Transaction statuses
export const TRANSACTION_STATUSES = [
  'CREATED',
  'QUOTED',
  'AWAITING_AUTHORIZATION',
  'PROCESSING',
  'COMPLETED',
  'FAILED',
  'EXPIRED',
  'CANCELLED',
  'RECONCILIATION_REQUIRED',
] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

// Valid state transitions
export const VALID_TRANSITIONS: Record<TransactionStatus, TransactionStatus[]> = {
  CREATED: ['QUOTED', 'FAILED'],
  QUOTED: ['AWAITING_AUTHORIZATION', 'EXPIRED', 'FAILED'],
  AWAITING_AUTHORIZATION: ['PROCESSING', 'CANCELLED', 'FAILED'],
  PROCESSING: ['COMPLETED', 'FAILED', 'RECONCILIATION_REQUIRED'],
  COMPLETED: [], // Terminal state
  FAILED: [], // Terminal state
  EXPIRED: [], // Terminal state
  CANCELLED: [], // Terminal state
  RECONCILIATION_REQUIRED: ['COMPLETED', 'FAILED'],
};

// Support case statuses
export const CASE_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

// Priorities
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
export type Priority = (typeof PRIORITIES)[number];

// Rate precision multiplier
export const RATE_PRECISION = 10000;

// Quote expiration default (5 minutes)
export const DEFAULT_QUOTE_EXPIRATION_SECONDS = 300;

// OTP expiration (5 minutes)
export const OTP_EXPIRATION_SECONDS = 300;
