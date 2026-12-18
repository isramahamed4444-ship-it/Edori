import { TransactionStatus, VALID_TRANSITIONS } from './constants';

/**
 * Validates whether a transaction state transition is allowed.
 * Returns true if the transition from currentStatus to newStatus is valid.
 */
export function isValidTransition(
  currentStatus: TransactionStatus,
  newStatus: TransactionStatus,
): boolean {
  const allowed = VALID_TRANSITIONS[currentStatus];
  return allowed ? allowed.includes(newStatus) : false;
}

/**
 * Calculate fee for a given amount.
 * All values in minor units (cents).
 * feePercent is in basis points (e.g., 150 = 1.50%)
 */
export function calculateFee(
  amount: number,
  feePercent: number,
  flatFee: number,
): number {
  // Percentage fee: (amount * feePercent) / 10000, rounded to nearest integer
  const percentageFee = Math.round((amount * feePercent) / 10000);
  return percentageFee + flatFee;
}

/**
 * Calculate destination amount given source amount, rate, and fee.
 * All monetary values in minor units (cents).
 * Rate is multiplied by RATE_PRECISION (10000).
 */
export function calculateDestinationAmount(
  sourceAmount: number,
  rate: number,
  feeAmount: number,
): number {
  const amountAfterFee = sourceAmount - feeAmount;
  // Apply exchange rate: (amountAfterFee * rate) / RATE_PRECISION
  return Math.round((amountAfterFee * rate) / 10000);
}

/**
 * Validate that a phone number looks like a Somaliland number.
 * Accepts formats: +252XXXXXXXXX
 */
export function isValidSomalilandPhone(phone: string): boolean {
  return /^\+252\d{9}$/.test(phone);
}
