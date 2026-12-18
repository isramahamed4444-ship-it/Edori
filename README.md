# EDORI — Move Money. Simply.

**Somaliland Mobile Money Exchange Platform**  
Exchange corridors: **Telesom Zaad ⇄ Dahabshiil eDahab**

> ⚠️ **DEMO SANDBOX NOTICE**: This platform operates in a simulated demonstration environment. All telecom debits, credits, and ledger settlements are simulated. No real mobile money is moved, and no mobile-money PINs are ever requested or stored.

---

## 1. Project Overview

Edori is an end-to-end fintech platform consisting of four modular components:

1. **Customer Mobile Application (`apps/mobile/`)**: Flutter + Material 3 + Riverpod (`flutter_riverpod`) + GoRouter + Dio. Includes bilingual Somali/English support, quote locks, and live exchange flows.
2. **Operations Admin Dashboard (`apps/admin/`)**: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui + Zustand + TanStack Table + Recharts + Biome. Features the Operations Command Center, Transactions Ledger, Corridor Rates (`Zaad ↔ eDahab`), Customers & Accounts, Support Desk & Disputes, Liquidity & Float Pools, Gateways & Connectivity, Audit Trails, and Circuit Breakers & Parameters. *(A legacy React 18 + Vite prototype is preserved in `apps/admin-vite-backup/`.)*
3. **Core Backend Engine (`apps/api/`)**: NestJS 10 + TypeScript + Prisma ORM + SQLite (Dev) / PostgreSQL-compatible schema (Prod). Implements integer minor-unit financial calculations, deterministic transaction state transitions, idempotency keys, and audit logging.
4. **Technical Documentation (`docs/`)**: Architectural blueprints, database schema specifications, REST API contracts, security threat model, telecom provider integration plan, and local setup guide.

---

## 2. Repository Structure

```text
edori/
├── apps/
│   ├── api/                  # NestJS REST API + Prisma ORM (port 3001)
│   ├── admin/                # Next.js 16 Operations Admin Portal (port 3000)
│   ├── admin-vite-backup/    # Legacy Vite + React 18 admin backup
│   └── mobile/               # Flutter mobile app (Android / Chrome)
├── docs/                     # Architecture, schema, API contract, security, setup
├── package.json              # Root workspace & convenience scripts
└── README.md
```

---

## 3. Brand Identity

- **Brand Name**: EDORI
- **Tagline**: Move Money. Simply.
- **Primary Color**: `#462D81`
- **Secondary Color**: `#6F55B5`
- **Accent Color**: `#A78BFA`
- **Background**: `#F8F7FC`
- **Primary Text**: `#191626`
- **Success / Warning / Error**: `#16845B` / `#B7791F` / `#C03945`
- **Provider Colors**: Zaad `#008751` · eDahab `#E31B23`

---

## 4. Demo Credentials

### Back-Office Administrator
- **Portal Login URL**: `http://localhost:3000/auth/v1/login` (dashboard at `http://localhost:3000/dashboard/default`)
- **Email**: `admin@edori.so` (Phone: `+252634000001`)
- **Password**: `EdoriAdmin2024!`
- **Role**: `SUPER_ADMIN`

### Customer Mobile User
- **Phone**: `+252634100001` (Telesom Zaad)
- **Recipient**: `+252659887766` (Dahabshiil eDahab)
- **Demo OTP**: `123456`

---

## 5. Quick Start Guide (Windows / macOS / Linux)

### Backend API (`apps/api`)
```powershell
cd apps/api
Copy-Item .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run start:dev
```
- **API Base URL**: `http://localhost:3001/api`
- **Health Check**: `http://localhost:3001/api/health`

### Admin Dashboard (`apps/admin`)
```powershell
cd apps/admin
npm install
npm run dev
```
- **Dashboard URL**: `http://localhost:3000`
- `/api/*` requests are automatically proxied to `http://localhost:3001/api/*` (configurable via `API_INTERNAL_URL`).

### Customer Mobile App (`apps/mobile`)
```powershell
cd apps/mobile
flutter pub get
flutter run -d chrome # or -d android
```
- Defaults to `http://10.0.2.2:3001` for the Android emulator; override with `--dart-define=API_BASE_URL=http://localhost:3001`.

### Root Workspace Scripts
From the repository root:
```powershell
npm run start:api
npm run start:admin
npm run test:api
npm run build:admin
```

---

## 6. Running Automated Tests & Checks

```powershell
# Backend Unit & Integration Tests
cd apps/api
npm test

# Admin Dashboard Lint & Build Verification
cd apps/admin
npm run check
npm run build

# Mobile Unit & Widget Tests
cd apps/mobile
flutter test
```

---

## 7. Documentation Directory

- [System Architecture](docs/architecture.md)
- [Database Schema & Ledger Specifications](docs/database-schema.md)
- [API Contract & Response Payloads](docs/api-contract.md)
- [Security Architecture & Threat Model](docs/security.md)
- [Zaad & eDahab Provider Integration Plan](docs/provider-integration-plan.md)
- [Local Developer Setup Guide](docs/setup.md)
