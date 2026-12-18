# EDORI — System Architecture

**Tagline:** Move Money. Simply.  
**Version:** 0.1.0-alpha (Demonstration & Sandbox)

---

## 1. Executive Summary

Edori is a specialized fintech platform enabling seamless, secure mobile money exchange across Somaliland's primary mobile wallet ecosystems:
- **Telesom Zaad** (USD-denominated mobile money)
- **Dahabshiil eDahab** (USD-denominated mobile money)

The platform provides dual corridors:
1. **Zaad → eDahab**
2. **eDahab → Zaad**

During early development and sandbox stages, all fund movement is executed via a sandboxed Demo Provider Adapter. Real fund movement will strictly require official operator agreements, regulatory licensing (Bank of Somaliland fintech directives), and bilateral API gateway integration.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Customer & Operational Touchpoints"]
        Mobile["Flutter Android App\n(Riverpod, GoRouter, Dio)"]
        Admin["Admin Dashboard\n(React, Vite, Tailwind CSS)"]
    end

    subgraph Edge["Gateway & Security Perimeter"]
        LB["Reverse Proxy / TLS 1.3 / WAF"]
        RateLimiter["Rate Limiting & Throttler"]
    end

    subgraph Core["Edori Backend Engine (NestJS + TypeScript)"]
        AuthMod["Auth & Session Module\n(JWT, Simulated OTP, RBAC)"]
        QuoteEngine["Quote & Fee Engine\n(Deterministic Minor-Unit Math)"]
        TxMachine["Transaction State Machine\n(Strict Transitions & Idempotency)"]
        ReconEngine["Reconciliation & Audit Engine"]
        AdminMod["Admin & Platform Controls"]
    end

    subgraph Data["Persistence & Event Log"]
        DB[(PostgreSQL / SQLite Dev\nPrisma ORM)]
        AuditLog[(Immutable Audit Log)]
    end

    subgraph Providers["Provider Gateway Perimeter"]
        ProviderAdapter["IProviderAdapter Interface"]
        DemoAdapter["Demo Simulation Adapter\n(Configurable Latency & Failure)"]
        ZaadAdapter["Zaad Telesom API Adapter\n(Future Production)"]
        EdahabAdapter["eDahab Dahabshiil API Adapter\n(Future Production)"]
    end

    Mobile --> Edge
    Admin --> Edge
    Edge --> RateLimiter --> Core

    AuthMod --> DB
    QuoteEngine --> DB
    TxMachine --> DB
    TxMachine --> AuditLog
    ReconEngine --> DB
    AdminMod --> DB

    TxMachine --> ProviderAdapter
    ProviderAdapter --> DemoAdapter
    ProviderAdapter -.-> ZaadAdapter
    ProviderAdapter -.-> EdahabAdapter
```

---

## 3. Technology Stack & Component Responsibilities

### 3.1 Customer Mobile Application (`apps/mobile`)
- **Framework:** Flutter (Material 3) with Dart.
- **State Management:** Riverpod (code-generation friendly, testable providers).
- **Navigation:** GoRouter with declarative deep linking and auth redirection guards.
- **Networking:** Dio with custom interceptors for Bearer token refresh, idempotency headers, and structured error mapping.
- **Localization:** English (`en`) and Somali (`so`) full bilingual support.

### 3.2 Administrative Web Dashboard (`apps/admin`)
- **Framework:** React 18 with TypeScript.
- **Build Tool:** Vite with fast HMR and optimized tree-shaken bundles.
- **Styling:** Tailwind CSS with Edori design tokens (`#462D81`, `#6F55B5`, `#A78BFA`, `#F8F7FC`).
- **Data Fetching:** Axios with centralized JWT auth handling and toast notifications.
- **Security:** Server-side authorization check before triggering any privileged action; UI reflects permission boundaries.

### 3.3 Backend API & Business Engine (`apps/api`)
- **Runtime:** Node.js (v20+ / v24) with NestJS (TypeScript).
- **Persistence:** Prisma ORM with SQLite for instant local zero-dependency development, directly swappable with PostgreSQL in production.
- **Financial Arithmetic:** Integer minor units (cents / 1/100th USD) and basis-point rates ($1.0000 = 10,000). Floating-point arithmetic is strictly prohibited in monetary paths.
- **State Machine:** Deterministic state machine governing all financial flows.

---

## 4. Transaction Lifecycle & State Transitions

Edori enforces a formal finite state machine for every exchange transaction:

```mermaid
stateDiagram-v2
    [*] --> CREATED: User requests exchange intent
    CREATED --> QUOTED: Valid exchange quote generated & locked
    QUOTED --> EXPIRED: Quote validity window elapsed (default: 300s)
    QUOTED --> AWAITING_AUTHORIZATION: User confirms quote & initiates debit
    AWAITING_AUTHORIZATION --> CANCELLED: User explicitly aborts before debit submission
    AWAITING_AUTHORIZATION --> PROCESSING: Provider debit accepted & pending credit
    PROCESSING --> COMPLETED: Source debited AND destination credited
    PROCESSING --> FAILED: Source debit failed OR credit failed with rollback
    PROCESSING --> RECONCILIATION_REQUIRED: Timeout or ambiguous provider response
    RECONCILIATION_REQUIRED --> COMPLETED: Operator manual reconciliation / webhook confirmation
    RECONCILIATION_REQUIRED --> FAILED: Operator manual refund / void
    COMPLETED --> [*]
    FAILED --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```

### State Definitions

| State | Semantic Meaning | Safe Next States |
|---|---|---|
| `CREATED` | Transaction record created, rate query initiated | `QUOTED`, `FAILED` |
| `QUOTED` | Rate locked with timestamped expiration (e.g., 5 min) | `AWAITING_AUTHORIZATION`, `EXPIRED`, `FAILED` |
| `AWAITING_AUTHORIZATION` | User submitted confirmation; awaiting customer approval / push prompt | `PROCESSING`, `CANCELLED`, `FAILED` |
| `PROCESSING` | Debit instruction sent to source wallet provider | `COMPLETED`, `FAILED`, `RECONCILIATION_REQUIRED` |
| `COMPLETED` | Both source debit and destination credit authoritatively confirmed | Terminal |
| `FAILED` | Transaction failed with clear terminal reason | Terminal |
| `EXPIRED` | Quote window closed without user confirmation | Terminal |
| `CANCELLED` | Aborted by customer before processing begins | Terminal |
| `RECONCILIATION_REQUIRED` | Inconclusive status from provider; manual operator audit needed | `COMPLETED`, `FAILED` |

---

## 5. Idempotency & Fault-Tolerance Strategy

1. **Idempotency Keys:** Every quote conversion and transaction execution requires a client-generated UUID `idempotencyKey`. Duplicate submissions with the identical key return the existing record and state rather than re-executing.
2. **Two-Legged Settlement Simulation:**
   - Leg 1: Debit from User's Source Wallet (Zaad or eDahab).
   - Leg 2: Credit to User's Destination Wallet (eDahab or Zaad).
3. **Reconciliation Queue:** If Leg 1 succeeds but Leg 2 fails or experiences network timeouts, the transaction transitions immediately into `RECONCILIATION_REQUIRED`. Automatic blind retries of money movement are strictly forbidden.

---

## 6. Security Boundaries

- **No Mobile-Money PIN Storage:** The application never requests, transmits, or stores Zaad or eDahab customer PINs. All authorization occurs via standard operator push USSD or out-of-band authorization.
- **JWT Protection:** Access tokens are short-lived (15 minutes); refresh tokens are rotated and revocable.
- **Audit Immutability:** Any administrative rate adjustment, limit change, or manual transaction reconciliation generates a permanent `AuditEvent` record with user ID, timestamp, and before/after metadata.
