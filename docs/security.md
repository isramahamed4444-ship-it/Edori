# EDORI — Security Architecture & Threat Model

**Platform:** Edori Somaliland Mobile Money Exchange  
**Security Standard:** Zero-Trust Financial Perimeter

---

## 1. Core Principles

1. **Never Store Mobile Money PINs:**
   The customer's Zaad or eDahab secret PIN is strictly between the subscriber and the telecom operator. Edori never collects, transmits, decrypts, or persists mobile wallet PINs. All authorization occurs via telecom operator push notifications (USSD prompt) or official API OAuth/direct authorization.
2. **Deterministic Minor-Unit Arithmetic:**
   All monetary amounts are strictly held as integer minor units (cents). Floating-point conversions are prohibited in transactional pathways to prevent IEEE 754 precision drift or rounding exploitation.
3. **Strict Idempotency:**
   Every financial debit and quote commitment requires a unique, client-provided UUID `idempotencyKey`. Re-submitting the exact same transaction request returns the existing record state and never executes a duplicate debit.
4. **Authoritative Provider Confirmation:**
   A transaction is never marked `COMPLETED` merely because an HTTP request was dispatched. Completion strictly requires authoritative synchronous or asynchronous signed confirmation from the payment adapter.
5. **Separation of Privileges (RBAC):**
   Role hierarchy: `CUSTOMER` < `ADMIN` < `SUPER_ADMIN`.
   - Rates and system limits can only be modified by `SUPER_ADMIN`.
   - Manual state adjustments generate tamper-evident audit logs.
   - Hiding a UI button is treated as cosmetic; all permissions are authoritatively verified server-side.

---

## 2. Authentication & Session Management

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer (Mobile)
    participant API as Edori API Gateway
    participant OTP as SMS / Simulated Engine
    participant DB as Secure Database

    Customer->>API: POST /auth/login { phone: "+252634100001" }
    API->>DB: Check user status & rate limit
    API->>OTP: Generate random 6-digit OTP (expires in 300s)
    OTP-->>Customer: Deliver OTP (SMS / Demo Log)
    Customer->>API: POST /auth/verify-otp { phone, code }
    API->>DB: Validate OTP hash, single-use check
    API->>DB: Create RefreshToken (UUIDv4, 7-day TTL)
    API-->>Customer: Return { accessToken (15m TTL), refreshToken }
```

### 2.1 Token Specifications
- **Access Token:** Short-lived (15 minutes), signed with HMAC-SHA256 using an environment-isolated `JWT_SECRET`.
- **Refresh Token:** Stored in database, revoked upon logout, password change, or suspicious activity.
- **Password Security:** Admin passwords hashed using `bcrypt` (12 salt rounds).

---

## 3. Threat Model & Mitigations

| Threat | Attack Vector | Edori Mitigation |
|---|---|---|
| **Double Spend / Race Condition** | Concurrent rapid click on "Confirm Exchange" | DB unique index on `idempotencyKey`, database transactions with row-level locks, single transition check. |
| **Quote Tampering** | Manipulating rate or fee in client payload | Client only submits `quoteId`. The server looks up the immutable quote record created by the Quote Engine. |
| **Brute-Force OTP** | Iterating 6-digit codes (1,000,000 combinations) | Rate-limiting via `@nestjs/throttler` (max 5 attempts per phone per 10 minutes), OTP invalidation after 3 failures. |
| **Privilege Escalation** | Calling `/admin/rates` with Customer JWT | `JwtAuthGuard` + `RolesGuard` verifies JWT claim and cross-checks active user status in DB. |
| **Stale Quote Exploitation** | Submitting a quote after market FX spike | Quotes have an explicit `quoteExpiresAt` timestamp. State machine blocks transition from `QUOTED` if expired. |
| **Split-Brain Provider State** | Source wallet debited, destination timeout | Transaction transitions to `RECONCILIATION_REQUIRED`. No automatic blind retries of money movement. |

---

## 4. Audit Logging & Compliance

Every sensitive event generates an immutable `AuditEvent` with:
- `action`: E.g., `RATE_UPDATE`, `MANUAL_RECONCILIATION`, `USER_SUSPENDED`.
- `userId`: Identifier of the administrative actor.
- `entityType` & `entityId`: Impacted object.
- `metadata`: JSON payload containing old state and new state diff.
- `ipAddress`: Remote client IP address.
- `createdAt`: Immutable server timestamp.
