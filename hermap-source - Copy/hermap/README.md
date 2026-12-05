# የእሷMAP (HERMAP)

AI-powered Women's Safety, Empowerment, and Support Platform for Ethiopia. Interface language choices: English, Amharic, Afaan Oromoo, Tigrinya, and Somali. AI support currently responds in English and Amharic.

The shared navigation and key dashboard labels are translated for all five choices; some page-specific content remains in English and needs full localization review before being presented as fully translated.

> **Demonstration & Ethics Notice:** Sample organizations, service map markers, metrics, and user records seeded by this repository are clearly labeled synthetic demonstration data. No real survivor data or real Fayda national ID numbers are stored.

## Architecture & Technology Stack

- **Frontend (`client/`)**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React, React Router, Leaflet + OpenStreetMap.
- **Backend (`server/`)**: Node.js, Express.js, TypeScript, Zod validation, Helmet, express-rate-limit, bcryptjs, JWT over HttpOnly cookies, double-submit CSRF protection.
- **Database (`server/prisma/`)**: Normalized **PostgreSQL** schema (`schema.prisma` + SQL migration in `server/prisma/migrations/`) with an automatic **SQLite** fallback schema (`schema.sqlite.prisma`) for zero-setup local evaluation when PostgreSQL is not installed.
- **AI Support & Analytics**: Backend-only AI proxy supporting **Mock AI Mode** (default when no API key is set), **OpenAI**, and **Google Gemini**—with deterministic emergency detection and non-judgmental ethics guardrails.

## Project Structure

```text
hermap/
├── client/                  # React + Vite + Tailwind frontend
│   └── src/
│       ├── components/      # Reusable UI primitives, Leaflet map, SVG charts
│       ├── context/         # AuthContext (HttpOnly cookie session) & ToastContext
│       ├── i18n/            # English & Amharic (አማርኛ) translations
│       ├── layouts/         # PublicLayout & DashboardLayout (with Quick Exit)
│       ├── pages/           # Public, Auth, User Dashboard, Org Portal, Admin Console
│       ├── services/        # CSRF-aware API client
│       └── types/           # TypeScript domain models
├── server/                  # Express + TypeScript + Prisma backend
│   ├── prisma/
│   │   ├── migrations/      # Initial PostgreSQL SQL migration
│   │   ├── schema.prisma    # Primary PostgreSQL schema
│   │   ├── schema.sqlite.prisma # Local SQLite fallback schema
│   │   └── seed.ts          # Synthetic bilingual demo data
│   ├── src/
│   │   ├── config/          # Environment & Prisma client
│   │   ├── middleware/      # Auth, RBAC, Org approval guard, CSRF/Helmet, Audit, Errors
│   │   ├── routes/          # Modular REST API routes
│   │   ├── services/        # AI Assistant, AI Analytics, Notifications
│   │   ├── utils/           # Crypto, sanitization, reference numbers
│   │   └── validators/      # Zod request schemas
│   └── tests/               # Node test + Supertest API/security tests
├── docs/                    # API & Deployment documentation
├── docker-compose.yml       # PostgreSQL 16 service
└── .env.example             # Environment variable template
```

## Prerequisites

- **Node.js** `>= 20.x` and `npm`
- **PostgreSQL** `15+` (via Docker Compose or local PostgreSQL installation) — *or use the included SQLite local fallback mode.*

## Installation & Setup

### 1. Configure Environment Variables

```bash
cp .env.example .env
```

For **PostgreSQL** (recommended):
1. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
2. Update `.env`:
   ```env
   DB_PROVIDER=postgresql
   DATABASE_URL=postgresql://hermap:hermap_dev_password_change_me@localhost:5432/hermap_db?schema=public
   ```

For **Zero-Dependency Local Demo (SQLite)**:
Keep the default `.env.example` settings (`DB_PROVIDER=sqlite` and `DATABASE_URL="file:./dev.db"`).

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Initialize Database & Seed Synthetic Demo Data

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

*(For PostgreSQL production migrations: `npm --prefix server run db:migrate`)*

### 4. Start Development Servers

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

### 5. Run Automated Tests & Typecheck

```bash
npm test
npm run build
```

## Demo Account Credentials (Synthetic Test Data)

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **General User** | `user@hermap.demo` | `DemoUser!2026` | Personal dashboard, reporting, AI chat, marketplace |
| **Support Organization (Approved)** | `org@hermap.demo` | `DemoOrg!2026` | Approved org portal, assigned cases, notes |
| **Organization Staff** | `staff@hermap.demo` | `DemoStaff!2026` | Assigned case worker portal |
| **Support Organization (Pending)** | `pendingorg@hermap.demo` | `DemoOrg!2026` | Demonstrates admin approval gate |
| **Platform Administrator** | `admin@hermap.demo` | `DemoAdmin!2026` | Triage assignment, approvals, CMS, AI analytics, audit logs |

## Security & Privacy Highlights

- **No localStorage secrets**: JWT sessions are issued strictly in `HttpOnly`, `SameSite=Lax` cookies paired with double-submit `X-CSRF-Token` validation.
- **Identity isolation**: `IdentityVerification` (simulated Fayda demo) is stored separately from `SupportRequest`. Anonymous submissions mask requester identity from organizations and can optionally detach from user accounts.
- **Strict RBAC & Org Isolation**: Support organizations only access requests explicitly assigned to them *after* administrator approval. `InternalCaseNote` records are never exposed to general users or unassigned organizations.
- **AI Safety Guardrails**: AI assistant detects emergencies first, never blames or pressures survivors, never claims to replace professionals, and AI analytics never judge truthfulness or predict individual risk.
