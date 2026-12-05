# የእሷMAP (HERMAP) REST API Documentation

Base URL: `/api`

State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) require the `X-CSRF-Token` header matching the `hermap_csrf` cookie (obtainable via `GET /api/auth/csrf`).

## Authentication (`/api/auth`)
- `GET /api/auth/csrf` — Issues CSRF cookie and returns `{ csrfToken }`.
- `POST /api/auth/register` — Register `GENERAL_USER` account with strong password & terms acceptance.
- `POST /api/auth/login` — Authenticate and set `HttpOnly` session cookie.
- `POST /api/auth/logout` — Clear session cookie and record audit entry.
- `GET /api/auth/me` — Return authenticated user profile & organization link.
- `POST /api/auth/forgot-password` — Generate single-use password reset token (returns demo preview token only when `DEMO_MODE=true` in non-production).
- `POST /api/auth/reset-password` — Reset password and increment `tokenVersion` to invalidate prior sessions.

## User Profile, Fayda Demo & Notifications (`/api/users`)
- `PUT /api/users/profile` — Update name, phone, city, subCity, preferredLanguage (`en` | `am`).
- `GET /api/users/fayda-verification` — Retrieve isolated simulated Fayda verification state.
- `POST /api/users/fayda-verification/demo` — Run simulated verification with synthetic `FAYDA-DEMO-*` test code.
- `GET /api/users/notifications` — List recent user notifications.
- `PATCH /api/users/notifications/:id/read` — Mark single notification as read.
- `POST /api/users/notifications/read-all` — Mark all notifications as read.

## Confidential Support Reporting (`/api/reports`)
- `POST /api/reports` — Submit confidential or anonymous GBV support request (generates `HM-YYYY-XXXXXX` reference).
- `GET /api/reports/mine` — List support requests owned by the signed-in user.
- `GET /api/reports/:id` — View single owned request and non-internal communication thread (`InternalCaseNote` excluded).
- `POST /api/reports/:id/messages` — Send a secure message on an owned request.

## AI Support Assistant (`/api/ai`)
- `GET /api/ai/status` — Returns `{ isMockMode, provider }`.
- `GET /api/ai/conversations` — List user's saved AI conversations.
- `POST /api/ai/chat` — Send message in `en` or `am` with optional `saveHistory`. Enforces emergency detection and safety rules.
- `DELETE /api/ai/conversations/:id` — Delete one saved conversation.
- `DELETE /api/ai/conversations` — Delete all saved AI conversations for the user.

## Public & Directory Endpoints
- `GET /api/locations/categories` — List 6 support service categories.
- `GET /api/locations` — List verified sample service locations (`isVerified: true` only; never survivor locations).
- `GET /api/marketplace/categories` — List 8 business categories.
- `GET /api/marketplace` — List `APPROVED` businesses and active promotions (`Open to all eligible customers`).
- `GET /api/marketplace/mine` — List businesses submitted by the current authenticated user.
- `POST /api/marketplace` — Submit a women-owned business listing for admin approval.
- `GET /api/awareness` — Search & filter published bilingual educational articles and videos.
- `POST /api/contact` — Submit public contact inquiry.

## Organization Portal (`/api/organizations`)
Requires `SUPPORT_ORG`, `ORG_STAFF`, or `ADMIN` role. Sensitive endpoints require `approvalStatus === 'APPROVED'`.
- `GET /api/organizations/me` — Retrieve linked organization details and staff roster.
- `PATCH /api/organizations/me/availability` — Update service availability (`ACCEPTING | LIMITED | PAUSED`).
- `GET /api/organizations/stats` — Aggregated counts for this organization's assigned cases.
- `GET /api/organizations/requests` — List ONLY requests assigned to this organization.
- `GET /api/organizations/requests/:id` — View assigned request with identity-masking for anonymous cases and restricted `internalNotes`.
- `PATCH /api/organizations/requests/:id/status` — Update request status.
- `PATCH /api/organizations/requests/:id/staff` — Assign case worker from same organization.
- `POST /api/organizations/requests/:id/notes` — Add restricted `InternalCaseNote`.
- `POST /api/organizations/requests/:id/messages` — Reply to requester if consented.

## Administrator & AI Analytics (`/api/admin`, `/api/analytics`)
Requires `ADMIN` role.
- `GET /api/admin/overview` — Aggregated platform counts.
- `GET /api/admin/organizations` / `PATCH /api/admin/organizations/:id/approval`
- `GET /api/admin/requests` / `POST /api/admin/requests/:id/assign`
- `GET /api/admin/businesses` / `PATCH /api/admin/businesses/:id/approval`
- `GET /api/admin/resources` / `POST /api/admin/resources` / `PUT /api/admin/resources/:id` / `DELETE /api/admin/resources/:id`
- `GET /api/admin/users` / `PATCH /api/admin/users/:id`
- `GET /api/admin/audit-logs`
- `GET /api/admin/config` / `PUT /api/admin/config`
- `GET /api/analytics` — Privacy-protected aggregated AI demand categorization, service trends, and organization workload insights.
