# EDORI — Local Development & Setup Guide

**Platform:** Somaliland Fintech Platform (Zaad ↔ eDahab)  
**Target Environment:** Windows 10/11 (PowerShell) / macOS / Linux

---

## 1. Prerequisites

| Software | Minimum Version | Verified Status |
|---|---|---|
| **Node.js** | v20.x or v24.x | Installed (`v24.18.0`) |
| **npm** | v10.x or v11.x | Installed (`11.16.0`) |
| **Git** | v2.40+ | Installed |
| **Flutter SDK** | v3.22+ (Channel stable) | Required for `apps/mobile` |
| **Android Studio / Android SDK** | Platform 34 | Required for Android build |
| **Database** | SQLite (Dev) / PostgreSQL (Prod) | SQLite zero-config enabled |

> [!NOTE]
> On Windows PowerShell, if script execution is restricted, execute npm commands using `npm.cmd` or invoke via Node:
> `node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" <command>`

---

## 2. Repository Layout

```
edori/
├── apps/
│   ├── api/          # NestJS backend REST API + Prisma ORM
│   ├── admin/        # React + TypeScript + Vite + Tailwind admin web app
│   └── mobile/       # Flutter customer application (Material 3 + Riverpod)
├── docs/             # Architecture, schema, API contract, security, setup
├── package.json      # Workspace root descriptor
└── README.md
```

---

## 3. Backend API Setup (`apps/api`)

### Step 3.1: Navigate & Install Dependencies
```powershell
cd c:\Users\masla\Downloads\edori\apps\api
npm install
```

### Step 3.2: Environment Configuration
Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```

Default contents of `.env`:
```env
PORT=3001
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="edori-dev-jwt-super-secret-key-32chars-minimum!"
JWT_EXPIRATION="900s"
REFRESH_TOKEN_EXPIRATION_DAYS=7
DEMO_MODE=true
DEMO_OTP_CODE="123456"
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
```

### Step 3.3: Database Migration & Seeding
Generate the Prisma client, create the SQLite database, and seed initial demo accounts:
```powershell
npx prisma generate
npx prisma db push
npm run seed
```

### Step 3.4: Run the Backend
```powershell
npm run start:dev
```
- API Base URL: `http://localhost:3001`
- Health check: `http://localhost:3001/health`

---

## 4. Admin Dashboard Setup (`apps/admin`)

### Step 4.1: Install Dependencies
```powershell
cd c:\Users\masla\Downloads\edori\apps\admin
npm install
```

### Step 4.2: Run in Development Mode
```powershell
npm run dev
```
- Admin Dashboard URL: `http://localhost:5173`

---

## 5. Mobile Application Setup (`apps/mobile`)

### Step 5.1: Prerequisites
Ensure Flutter SDK is on your system PATH (`flutter --version`).

### Step 5.2: Install Flutter Packages
```powershell
cd c:\Users\masla\Downloads\edori\apps\mobile
flutter pub get
```

### Step 5.3: Run the Customer App
```powershell
# For Android emulator or connected device:
flutter run -d android

# Or for Chrome preview:
flutter run -d chrome
```

---

## 6. Demo Credentials & Test Data

### Back-Office Administrator
- **URL:** `http://localhost:5173/login`
- **Email:** `admin@edori.so`
- **Password:** `EdoriAdmin2024!`
- **Role:** `SUPER_ADMIN`

### Customer Mobile Account
- **Phone:** `+252634100001`
- **OTP Code:** `123456` (Configurable via `DEMO_OTP_CODE`)
- **Role:** `CUSTOMER`

---

## 7. Running Automated Tests

```powershell
# Backend Unit & Integration Tests
cd c:\Users\masla\Downloads\edori\apps\api
npm test

# Admin Dashboard Tests
cd c:\Users\masla\Downloads\edori\apps\admin
npm test

# Mobile Widget & Unit Tests
cd c:\Users\masla\Downloads\edori\apps\mobile
flutter test
```

---

## 8. Resetting Demo Data

To wipe all transactions and restore the clean initial state:
```powershell
cd c:\Users\masla\Downloads\edori\apps\api
Remove-Item prisma\dev.db -ErrorAction SilentlyContinue
npx prisma db push
npm run seed
```

---

## 9. Current Limitations & Production Roadmap

1. **Simulated Money Movement:** Real fund movement requires telecom production API credentials and regulatory licensing from the Bank of Somaliland.
2. **Push USSD Prompt:** In demo mode, provider approvals are simulated automatically after a 1.5-second processing delay.
3. **SMS Delivery:** OTP codes are printed to the backend console and standard demo code `123456` is accepted.
