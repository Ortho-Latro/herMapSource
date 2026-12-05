# Deployment Guide — የእሷMAP (HERMAP)

## Production Checklist

1. **Secrets & Environment**
   - Set `NODE_ENV=production` and `DEMO_MODE=false`.
   - Generate cryptographically random 32+ character values for `JWT_SECRET`, `COOKIE_SECRET`, and `CSRF_SECRET`.
   - Set `CLIENT_URL` to your exact HTTPS frontend origin (e.g. `https://hermap.example.org`).
   - Store AI keys (`OPENAI_API_KEY` or `GEMINI_API_KEY`) strictly in server environment variables; never expose them in `client/`.

2. **PostgreSQL Database**
   - Provision PostgreSQL 15+ with TLS enabled and least-privilege DB user permissions.
   - Set `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME?sslmode=require`.
   - Run migrations:
     ```bash
     cd server
     npx prisma generate --schema=prisma/schema.prisma
     npx prisma migrate deploy --schema=prisma/schema.prisma
     ```

3. **Build & Run**
   ```bash
   npm run install:all
   npm run build
   npm --prefix server run start
   ```
   Serve `client/dist/` behind a reverse proxy (Nginx / Caddy / Cloudflare) with HTTPS enforced and proxy `/api/*` to the Express backend on port `5000`.

4. **Fayda / National ID Integration Note**
   - The current `IdentityVerification` module uses a clearly labeled **Simulated Demo Interface** (`FAYDA_DEMO`). Before enabling live national ID verification in production, integrate official Ethiopian Fayda OIDC/eKYC APIs with signed client assertions and formal data-protection approval.
