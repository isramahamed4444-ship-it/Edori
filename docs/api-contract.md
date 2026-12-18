# EDORI — API Contract Documentation

**Base URL:** `http://localhost:3001` (Dev) | `https://api.edori.so` (Prod)  
**Standard Header:** `Authorization: Bearer <access_token>` (for authenticated endpoints)  
**Content-Type:** `application/json`

---

## 1. Response Structure

All endpoints return standard JSON responses. Success responses provide the requested resource, and error responses adhere to the standard RFC 7807 / NestJS exception structure:

```json
{
  "statusCode": 400,
  "message": "Invalid Somaliland phone number. Use format: +252XXXXXXXXX",
  "error": "Bad Request"
}
```

---

## 2. Authentication & Identity

### 2.1 Register Customer
Initiates user registration and dispatches an OTP.
- **Method:** `POST`
- **Path:** `/auth/register`
- **Auth:** Public
- **Request Body:**
```json
{
  "phone": "+252634112233",
  "name": "Sahra Jama",
  "preferredLang": "so"
}
```
- **Response `201 Created`:**
```json
{
  "message": "Registration initiated. Verification OTP sent.",
  "phone": "+252634112233",
  "isDemo": true,
  "demoOtp": "123456"
}
```

---

### 2.2 Verify OTP (Registration & Login)
Verifies the SMS code and produces JWT access & refresh tokens.
- **Method:** `POST`
- **Path:** `/auth/verify-otp`
- **Auth:** Public
- **Request Body:**
```json
{
  "phone": "+252634112233",
  "code": "123456",
  "purpose": "REGISTRATION"
}
```
- **Response `200 OK`:**
```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "d7a46f28-...",
  "user": {
    "id": "c1f7a4e0-...",
    "phone": "+252634112233",
    "name": "Sahra Jama",
    "role": "CUSTOMER",
    "preferredLang": "so"
  }
}
```

---

### 2.3 Request Customer Login OTP
- **Method:** `POST`
- **Path:** `/auth/login`
- **Auth:** Public
- **Request Body:**
```json
{
  "phone": "+252634100001"
}
```
- **Response `200 OK`:**
```json
{
  "message": "OTP sent successfully",
  "phone": "+252634100001",
  "isDemo": true,
  "demoOtp": "123456"
}
```

---

### 2.4 Administrative Login
Direct password authentication for operators and compliance officers.
- **Method:** `POST`
- **Path:** `/auth/admin-login`
- **Auth:** Public
- **Request Body:**
```json
{
  "email": "admin@edori.so",
  "password": "EdoriAdmin2024!"
}
```
- **Response `200 OK`:**
```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "88ef211a-...",
  "user": {
    "id": "f51a2d10-...",
    "email": "admin@edori.so",
    "name": "Edori Admin",
    "role": "SUPER_ADMIN"
  }
}
```

---

### 2.5 Refresh Access Token
- **Method:** `POST`
- **Path:** `/auth/refresh`
- **Auth:** Public
- **Request Body:**
```json
{
  "refreshToken": "d7a46f28-..."
}
```
- **Response `200 OK`:**
```json
{
  "accessToken": "eyJhbGciOi..."
}
```

---

## 3. Exchange Quotes

### 3.1 Get Active Exchange Rates & Corridors
- **Method:** `GET`
- **Path:** `/quotes/rates`
- **Auth:** Customer / Admin
- **Response `200 OK`:**
```json
[
  {
    "id": "rate-zaad-edahab",
    "sourceWallet": "ZAAD",
    "destWallet": "EDAHAB",
    "rate": 10000,
    "feePercent": 150,
    "flatFee": 50,
    "minAmount": 100,
    "maxAmount": 50000000,
    "isActive": true
  },
  {
    "id": "rate-edahab-zaad",
    "sourceWallet": "EDAHAB",
    "destWallet": "ZAAD",
    "rate": 10000,
    "feePercent": 150,
    "flatFee": 50,
    "minAmount": 100,
    "maxAmount": 50000000,
    "isActive": true
  }
]
```

---

### 3.2 Request Exchange Quote
Generates a locked-rate quote valid for 300 seconds.
- **Method:** `POST`
- **Path:** `/quotes`
- **Auth:** Customer
- **Request Body:**
```json
{
  "sourceWallet": "ZAAD",
  "destinationWallet": "EDAHAB",
  "sourceAmount": 10000,
  "sourcePhone": "+252634100001",
  "destinationPhone": "+252659887766"
}
```
- **Response `201 Created`:**
```json
{
  "quoteId": "q-91e8432a-...",
  "sourceWallet": "ZAAD",
  "destinationWallet": "EDAHAB",
  "sourceAmount": 10000,
  "feeAmount": 200,
  "netSourceAmount": 9800,
  "destinationAmount": 9800,
  "exchangeRate": 10000,
  "rateFormatted": "1.0000",
  "expiresAt": "2026-10-25T01:30:00.000Z",
  "expiresInSeconds": 300,
  "isDemo": true
}
```

---

## 4. Transactions

### 4.1 Execute Transaction (Commit Quote)
Transitions quote from `QUOTED` to `PROCESSING` with strict idempotency control.
- **Method:** `POST`
- **Path:** `/transactions`
- **Auth:** Customer
- **Request Body:**
```json
{
  "quoteId": "q-91e8432a-...",
  "idempotencyKey": "8f88a2b7-a379-4bc2-8959-5d469f323714",
  "sourcePhone": "+252634100001",
  "destinationPhone": "+252659887766"
}
```
- **Response `201 Created` / `200 OK` (if idempotent replay):**
```json
{
  "id": "tx-8f88a2b7-...",
  "idempotencyKey": "8f88a2b7-a379-4bc2-8959-5d469f323714",
  "userId": "c1f7a4e0-...",
  "sourceWallet": "ZAAD",
  "destinationWallet": "EDAHAB",
  "sourcePhone": "+252634100001",
  "destinationPhone": "+252659887766",
  "sourceAmount": 10000,
  "destinationAmount": 9800,
  "feeAmount": 200,
  "exchangeRate": 10000,
  "status": "COMPLETED",
  "providerRef": "DEMO-PROV-992384",
  "isDemo": true,
  "completedAt": "2026-10-25T01:25:05.100Z",
  "createdAt": "2026-10-25T01:25:04.000Z"
}
```

---

### 4.2 List Customer Transactions
- **Method:** `GET`
- **Path:** `/transactions?page=1&limit=20`
- **Auth:** Customer
- **Response `200 OK`:**
```json
{
  "items": [
    {
      "id": "tx-8f88a2b7-...",
      "sourceWallet": "ZAAD",
      "destinationWallet": "EDAHAB",
      "sourceAmount": 10000,
      "destinationAmount": 9800,
      "feeAmount": 200,
      "status": "COMPLETED",
      "createdAt": "2026-10-25T01:25:04.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

## 5. Administrative Controls

| Endpoint | Method | Role | Description |
|---|---|---|---|
| `/admin/dashboard` | GET | ADMIN, SUPER_ADMIN | KPI counts, volume, failure rates |
| `/admin/transactions` | GET | ADMIN, SUPER_ADMIN | Filterable transactions ledger |
| `/admin/transactions/:id` | GET | ADMIN, SUPER_ADMIN | Detailed transaction timeline |
| `/admin/transactions/:id/status`| PATCH | SUPER_ADMIN | Manual reconciliation state override |
| `/admin/users` | GET | ADMIN, SUPER_ADMIN | Paginated user management table |
| `/admin/users/:id` | PATCH | ADMIN, SUPER_ADMIN | Suspend / verify user account |
| `/admin/rates` | GET | ADMIN, SUPER_ADMIN | List configurable rates |
| `/admin/rates/:id` | PUT | SUPER_ADMIN | Adjust corridor fees and exchange ratios |
| `/admin/audit` | GET | ADMIN, SUPER_ADMIN | Immutable security and operational audit trail |
| `/admin/config` | GET | ADMIN, SUPER_ADMIN | Platform feature flags & thresholds |
| `/health` | GET | Public | Service health & database connectivity |
