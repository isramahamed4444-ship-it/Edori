# EDORI — Provider Integration Plan (Zaad & eDahab)

This document outlines the migration path from the initial **Demo Simulation Provider Adapter** to production integration with Telesom Zaad and Dahabshiil eDahab merchant/aggregator APIs.

---

## 1. Compliance & Legal Prerequisites

Before activating real fund transfers between Zaad and eDahab:
1. **Regulatory Approval:** Licensing under the Central Bank of Somaliland (Bank of Somaliland) National Payment System (NPS) regulatory sandbox or remittance/fintech directive.
2. **Merchant Agreements:**
   - Bilateral Merchant / API Partner Agreement with Telesom Somaliland for Zaad Merchant Services.
   - Corporate Merchant Agreement with Dahabshiil for eDahab API gateway credentials.
3. **Dedicated Escrow & Settlement Accounts:**
   - Pre-funded operational float account with Zaad.
   - Pre-funded operational float account with eDahab.
   - Real-time liquidity balancing ledger to prevent corridor depletion.

---

## 2. Provider Adapter Architecture

Edori uses the **Adapter Pattern** to decouple the core transaction state machine from telecom-specific network protocols.

```typescript
// apps/api/src/providers/provider.interface.ts
export interface IProviderAdapter {
  readonly name: string;
  readonly isDemo: boolean;

  /**
   * Request debit from customer's source wallet
   */
  requestDebit(params: DebitRequestParams): Promise<DebitResponse>;

  /**
   * Request credit to customer's destination wallet
   */
  requestCredit(params: CreditRequestParams): Promise<CreditResponse>;

  /**
   * Query status of an uncertain or pending transaction
   */
  checkStatus(providerRef: string): Promise<TransactionStatusResponse>;
}
```

---

## 3. Provider Specifics

### 3.1 Telesom Zaad Integration

- **Protocol:** REST / SOAP with Mutual TLS (mTLS) or HMAC-SHA256 request signature.
- **Customer Debit Flow:**
  1. Edori backend sends `InitiateCustomerDebit` with customer MSISDN (`+25263XXXXXXX`) and minor-unit amount.
  2. Telesom pushes USSD prompt to customer's device: *"Do you confirm transfer of $X to Edori?"*
  3. Customer inputs their private PIN directly into their phone hardware.
  4. Telesom invokes Edori's secure webhook endpoint with cryptographically signed payload containing transaction reference.
- **Float Credit Flow:**
  1. Once Zaad debit is authoritatively confirmed, Edori transfers funds from its corporate Zaad float to the recipient (or prepares counterpart leg).

---

### 3.2 Dahabshiil eDahab Integration

- **Protocol:** eDahab Merchant Web Service (JSON API over HTTPS with API Key + Secret Hash).
- **Customer Debit Flow:**
  1. Edori initiates `CreditInvoice` or `DebitCustomer` API call with customer account (`+25265XXXXXXX`).
  2. Customer receives push notification or USSD authorization request.
  3. Dahabshiil returns synchronous response or webhook callback with `TransactionId` and `InvoiceId`.
- **Settlement Verification:**
  - Verify signature against public certificate.
  - Assert amount matches minor-unit expectation down to the exact cent.

---

## 4. Handling Network Timeouts & Edge Cases

When interacting with telecom APIs, network drops and socket timeouts will occur. The system adheres to these critical rules:

1. **Never retry a debit upon timeout:** A timeout does NOT mean the customer was not charged. Retrying could cause double-charging.
2. **Move to `RECONCILIATION_REQUIRED`:** The transaction state immediately moves to `RECONCILIATION_REQUIRED`.
3. **Asynchronous Polling Job:** A scheduled reconciliation worker calls `adapter.checkStatus(providerRef)` up to 5 times over 15 minutes before alerting back-office staff.
4. **Manual Administrative Override:** Back-office operators can review the telecom portal, confirm the true state, and trigger manual resolution via `/admin/transactions/:id/status`.
