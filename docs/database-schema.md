# EDORI — Database Schema Documentation

This document describes the relational data model for the Edori Mobile Money Exchange Platform.

---

## 1. Storage & Number Representation Standards

### 1.1 Monetary Representation
- **Rule:** Never store or calculate monetary amounts using floating-point data types (`FLOAT`, `DOUBLE`, `REAL`).
- **Standard:** All currency values are stored as integers representing **minor units** (cents / 1/100 of USD).
  - Example: `$10.50` is represented as `1050`.
  - Example: `$1,000.00` is represented as `100000`.

### 1.2 Exchange Rate Precision
- **Standard:** Rates are stored as integers multiplied by a factor of **10,000** (basis units).
  - Example: 1.0000 parity is stored as `10000`.
  - Example: 1.0125 is stored as `10125`.
- **Fee Percentage:** Fee percentages are stored in **basis points** ($1\% = 100\text{ bps}$).
  - Example: $1.50\%$ is stored as `150`.

---

## 2. Entity Relationship Overview

```mermaid
erDiagram
    USER ||--o{ TRANSACTION : "initiates"
    USER ||--o{ AUDIT_EVENT : "triggers"
    USER ||--o{ SUPPORT_CASE : "submits"
    USER ||--o{ OTP_CODE : "receives"
    USER ||--o{ REFRESH_TOKEN : "holds"
    TRANSACTION ||--o{ AUDIT_EVENT : "generates"

    USER {
        string id PK
        string phone UK
        string name
        string email
        string role
        string status
        string passwordHash
        string preferredLang
        datetime lastLoginAt
        datetime createdAt
        datetime updatedAt
    }

    TRANSACTION {
        string id PK
        string idempotencyKey UK
        string userId FK
        string sourceWallet
        string destinationWallet
        string sourcePhone
        string destinationPhone
        int sourceAmount
        int destinationAmount
        int feeAmount
        int exchangeRate
        string status
        datetime quoteExpiresAt
        datetime completedAt
        string failureReason
        string providerRef
        boolean isDemo
        datetime createdAt
        datetime updatedAt
    }

    EXCHANGE_RATE {
        string id PK
        string sourceWallet
        string destWallet
        int rate
        int feePercent
        int flatFee
        int minAmount
        int maxAmount
        boolean isActive
        string updatedBy
        datetime createdAt
        datetime updatedAt
    }

    AUDIT_EVENT {
        string id PK
        string action
        string entityType
        string entityId
        string userId FK
        string transactionId FK
        string metadata
        string ipAddress
        datetime createdAt
    }

    SUPPORT_CASE {
        string id PK
        string userId FK
        string subject
        string description
        string status
        string priority
        string adminNotes
        string resolvedBy
        datetime createdAt
        datetime updatedAt
    }

    ADMIN_CONFIG {
        string id PK
        string key UK
        string value
        string updatedBy
        datetime updatedAt
    }
```

---

## 3. Detailed Table Specifications

### 3.1 `User`
Stores both registered customer wallets and back-office administrative staff.

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | String (UUID) | No | UUID v4 | Primary Key |
| `phone` | String | No | Unique | Somaliland MSISDN format: `+25263XXXXXXX` or `+25265XXXXXXX` |
| `name` | String | Yes | NULL | Customer display name or admin full name |
| `email` | String | Yes | NULL | Administrative contact email |
| `role` | String | No | `'CUSTOMER'` | `'CUSTOMER'`, `'ADMIN'`, `'SUPER_ADMIN'` |
| `status` | String | No | `'ACTIVE'` | `'ACTIVE'`, `'SUSPENDED'`, `'PENDING_VERIFICATION'` |
| `passwordHash` | String | Yes | NULL | Bcrypt hash (only populated for administrative roles) |
| `preferredLang`| String | No | `'so'` | Preferred UI language: `'so'` (Somali) or `'en'` (English) |
| `lastLoginAt` | DateTime | Yes | NULL | Last successful authentication timestamp |
| `createdAt` | DateTime | No | `now()` | Registration timestamp |
| `updatedAt` | DateTime | No | System | Last modification timestamp |

---

### 3.2 `Transaction`
The primary ledger for money exchanges between Zaad and eDahab.

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | String (UUID) | No | UUID v4 | Unique transaction reference |
| `idempotencyKey`| String | No | Unique | Client-provided UUID to prevent double submissions |
| `userId` | String | No | FK | Reference to User |
| `sourceWallet` | String | No | - | `'ZAAD'` or `'EDAHAB'` |
| `destinationWallet`| String | No | - | `'ZAAD'` or `'EDAHAB'` |
| `sourcePhone` | String | No | - | Sender wallet MSISDN |
| `destinationPhone`| String | No | - | Recipient wallet MSISDN |
| `sourceAmount` | Integer | No | - | Total debited from source wallet in cents |
| `destinationAmount`| Integer | No | - | Net amount credited to destination in cents |
| `feeAmount` | Integer | No | - | Fee charged for exchange in cents |
| `exchangeRate` | Integer | No | - | Rate factor $\times 10,000$ |
| `status` | String | No | `'CREATED'` | State machine phase |
| `quoteExpiresAt`| DateTime | Yes | NULL | Expiration timestamp for quote validity |
| `completedAt` | DateTime | Yes | NULL | Timestamp of verified provider settlement |
| `failureReason` | String | Yes | NULL | Human-readable & machine reason if failed |
| `providerRef` | String | Yes | NULL | Provider-issued transaction reference |
| `isDemo` | Boolean | No | `true` | Explicit indicator that transaction is simulated |
| `createdAt` | DateTime | No | `now()` | Creation timestamp |
| `updatedAt` | DateTime | No | System | State change timestamp |

---

### 3.3 `ExchangeRate`
Corridor pricing and fee schedules configured by authorized administrators.

| Column | Type | Description |
|---|---|---|
| `id` | String | Unique corridor identifier (e.g., `rate-zaad-edahab`) |
| `sourceWallet` | String | `'ZAAD'` or `'EDAHAB'` |
| `destWallet` | String | `'ZAAD'` or `'EDAHAB'` |
| `rate` | Integer | Fixed rate factor $\times 10,000$ (e.g., `10000` = 1.0000) |
| `feePercent` | Integer | Basis points (e.g., `150` = 1.50%) |
| `flatFee` | Integer | Fixed surcharge in minor units (e.g., `50` = $0.50) |
| `minAmount` | Integer | Minimum allowed transfer in minor units (`100` = $1.00) |
| `maxAmount` | Integer | Maximum single transfer limit (`50000000` = $500,000.00) |
| `isActive` | Boolean | Active flag for corridor availability |
| `updatedBy` | String | Admin User ID who modified the rate |

---

### 3.4 `AuditEvent`
Immutable log of all financial modifications, rate changes, and administrative actions.

| Column | Type | Description |
|---|---|---|
| `id` | String | UUID v4 |
| `action` | String | Action code (e.g., `RATE_UPDATE`, `TX_STATUS_CHANGE`) |
| `entityType` | String | Target entity (`TRANSACTION`, `EXCHANGE_RATE`, `USER`) |
| `entityId` | String | Identifier of affected entity |
| `userId` | String | Acting user or admin |
| `transactionId` | String | Linked transaction if applicable |
| `metadata` | String | JSON-serialized before/after changes or context |
| `ipAddress` | String | Client remote IP address |
| `createdAt` | DateTime | Immutable creation timestamp |
