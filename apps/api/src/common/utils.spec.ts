import { calculateFee, calculateDestinationAmount, isValidTransition, isValidSomalilandPhone } from './utils';

describe('calculateFee', () => {
  it('should calculate percentage fee + flat fee correctly', () => {
    // $100.00 (10000 cents), 1.50% (150 basis points), $0.50 flat (50 cents)
    const fee = calculateFee(10000, 150, 50);
    // Percentage: (10000 * 150) / 10000 = 150
    // Total: 150 + 50 = 200 ($2.00)
    expect(fee).toBe(200);
  });

  it('should handle zero percentage fee', () => {
    const fee = calculateFee(10000, 0, 100);
    expect(fee).toBe(100);
  });

  it('should handle zero flat fee', () => {
    const fee = calculateFee(10000, 200, 0);
    // (10000 * 200) / 10000 = 200
    expect(fee).toBe(200);
  });

  it('should round percentage fee to nearest integer', () => {
    // $33.33 (3333 cents), 1.50% (150 bp)
    const fee = calculateFee(3333, 150, 0);
    // (3333 * 150) / 10000 = 49.995 → 50
    expect(fee).toBe(50);
  });

  it('should handle small amounts', () => {
    // $1.00 (100 cents), 1.50% (150 bp), $0.50 flat
    const fee = calculateFee(100, 150, 50);
    // Percentage: (100 * 150) / 10000 = 2 (rounded)
    // Total: 2 + 50 = 52
    expect(fee).toBe(52);
  });

  it('should handle large amounts without overflow', () => {
    // $500,000 (50000000 cents), 1.50% (150 bp), $0.50 flat
    const fee = calculateFee(50000000, 150, 50);
    // Percentage: (50000000 * 150) / 10000 = 750000
    // Total: 750000 + 50 = 750050
    expect(fee).toBe(750050);
  });
});

describe('calculateDestinationAmount', () => {
  it('should calculate destination with 1:1 rate', () => {
    // $100 source, $2 fee, rate 1.0000 (10000)
    const dest = calculateDestinationAmount(10000, 10000, 200);
    // (10000 - 200) * 10000 / 10000 = 9800
    expect(dest).toBe(9800);
  });

  it('should handle different exchange rates', () => {
    // $100 source, $2 fee, rate 0.9500 (9500)
    const dest = calculateDestinationAmount(10000, 9500, 200);
    // (10000 - 200) * 9500 / 10000 = 9310
    expect(dest).toBe(9310);
  });

  it('should handle rate greater than 1', () => {
    // $100 source, $2 fee, rate 1.0500 (10500)
    const dest = calculateDestinationAmount(10000, 10500, 200);
    // (10000 - 200) * 10500 / 10000 = 10290
    expect(dest).toBe(10290);
  });

  it('should never produce negative amounts with valid inputs', () => {
    const dest = calculateDestinationAmount(100, 10000, 50);
    expect(dest).toBe(50);
  });
});

describe('isValidTransition', () => {
  it('should allow CREATED → QUOTED', () => {
    expect(isValidTransition('CREATED', 'QUOTED')).toBe(true);
  });

  it('should allow QUOTED → AWAITING_AUTHORIZATION', () => {
    expect(isValidTransition('QUOTED', 'AWAITING_AUTHORIZATION')).toBe(true);
  });

  it('should allow QUOTED → EXPIRED', () => {
    expect(isValidTransition('QUOTED', 'EXPIRED')).toBe(true);
  });

  it('should allow AWAITING_AUTHORIZATION → PROCESSING', () => {
    expect(isValidTransition('AWAITING_AUTHORIZATION', 'PROCESSING')).toBe(true);
  });

  it('should allow AWAITING_AUTHORIZATION → CANCELLED', () => {
    expect(isValidTransition('AWAITING_AUTHORIZATION', 'CANCELLED')).toBe(true);
  });

  it('should allow PROCESSING → COMPLETED', () => {
    expect(isValidTransition('PROCESSING', 'COMPLETED')).toBe(true);
  });

  it('should allow PROCESSING → FAILED', () => {
    expect(isValidTransition('PROCESSING', 'FAILED')).toBe(true);
  });

  it('should allow PROCESSING → RECONCILIATION_REQUIRED', () => {
    expect(isValidTransition('PROCESSING', 'RECONCILIATION_REQUIRED')).toBe(true);
  });

  it('should allow RECONCILIATION_REQUIRED → COMPLETED', () => {
    expect(isValidTransition('RECONCILIATION_REQUIRED', 'COMPLETED')).toBe(true);
  });

  // Invalid transitions
  it('should NOT allow CREATED → COMPLETED (skip states)', () => {
    expect(isValidTransition('CREATED', 'COMPLETED')).toBe(false);
  });

  it('should NOT allow COMPLETED → anything (terminal)', () => {
    expect(isValidTransition('COMPLETED', 'PROCESSING')).toBe(false);
    expect(isValidTransition('COMPLETED', 'FAILED')).toBe(false);
  });

  it('should NOT allow FAILED → anything (terminal)', () => {
    expect(isValidTransition('FAILED', 'COMPLETED')).toBe(false);
    expect(isValidTransition('FAILED', 'PROCESSING')).toBe(false);
  });

  it('should NOT allow EXPIRED → anything (terminal)', () => {
    expect(isValidTransition('EXPIRED', 'QUOTED')).toBe(false);
  });

  it('should NOT allow CANCELLED → anything (terminal)', () => {
    expect(isValidTransition('CANCELLED', 'PROCESSING')).toBe(false);
  });

  it('should NOT allow CREATED → PROCESSING (skip QUOTED)', () => {
    expect(isValidTransition('CREATED', 'PROCESSING')).toBe(false);
  });

  it('should NOT allow backward transitions', () => {
    expect(isValidTransition('PROCESSING', 'QUOTED')).toBe(false);
    expect(isValidTransition('AWAITING_AUTHORIZATION', 'QUOTED')).toBe(false);
  });
});

describe('isValidSomalilandPhone', () => {
  it('should accept valid Somaliland phone', () => {
    expect(isValidSomalilandPhone('+252634100001')).toBe(true);
  });

  it('should reject without country code', () => {
    expect(isValidSomalilandPhone('634100001')).toBe(false);
  });

  it('should reject too short', () => {
    expect(isValidSomalilandPhone('+25263410')).toBe(false);
  });

  it('should reject too long', () => {
    expect(isValidSomalilandPhone('+2526341000019')).toBe(false);
  });

  it('should reject non-numeric', () => {
    expect(isValidSomalilandPhone('+252abcdefghi')).toBe(false);
  });
});
