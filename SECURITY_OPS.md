# NOIR Menswear Production Security & Operations Runbook

## 1. Environment Variable Isolation
- **Vercel (`frontend`)**: Set ONLY server-side variables (never prefix with `NEXT_PUBLIC_`):
  - `BACKEND_API_URL` (HTTPS Render URL)
  - `INTERNAL_API_KEY` (shared secret matching Render)
- **Render (`backend`)**:
  - `NODE_ENV=production`
  - `DATABASE_URL` (Supabase pooled `:6543?pgbouncer=true`) & `DIRECT_URL` (Supabase `:5432`)
  - `JWT_SECRET` (64+ char random hex)
  - `INTERNAL_API_KEY` (64+ char random hex)
  - `CORS_ORIGIN=https://www.noirmens.site,https://noirmens.site`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER=noir-menswear`
- Never expose Supabase `service_role` keys or Cloudinary `API_SECRET` in frontend code or client bundles.

## 2. Supabase Database Security & Backups
1. Run `backend/prisma/supabase_rls.sql` in **Supabase -> SQL Editor** to enable Row Level Security (RLS) on all tables and revoke `anon`/`authenticated` PostgREST access.
2. Enable **Scheduled Backups / Point-in-Time Recovery (PITR)** under **Supabase -> Database -> Backups** (Pro plan) or export weekly `pg_dump` snapshots.
3. Verify access permissions by testing an unauthenticated `curl` against `https://<project-ref>.supabase.co/rest/v1/AdminUser` with your `anon` key — it must return `401`/`403` or `[]`.

## 3. Edge, WAF & DDoS Protection (Cloudflare + Vercel + Render)
- Point `noirmens.site` DNS through **Cloudflare** (Proxy enabled / orange cloud):
  - Enable **SSL/TLS -> Full (strict)** and **Always Use HTTPS**.
  - Enable **Security -> WAF -> Managed Rules** and **Bot Fight Mode**.
  - Add a Cloudflare Rate Limiting rule on `/api/admin/auth` and `/api/backend/uploads/*`.
- Render automatically restricts ingress to HTTPS port 443 and does not expose internal ports publicly.

## 4. Monitoring & Admin Activity Review
- Query `GET /api/backend/audit-logs` (as signed-in admin) or inspect `"AdminAuditLog"` in Supabase to monitor:
  - `ADMIN_LOGIN_FAILED`, `ADMIN_MFA_FAILED`, `ADMIN_REAUTH_FAILED`
  - `MEDIA_UPLOAD_REJECTED` (spoofed file upload attempts)
  - `PRODUCT_DELETE`, `ORDER_DELETE`, `CLIENT_DELETE`
- Monitor Render CPU/Memory metrics (**Render -> Metrics**) and Vercel Edge/Function logs (**Vercel -> Logs**).
- Keep Node.js LTS and dependencies updated via weekly **Dependabot** PRs and the **GitHub Actions CI & Security Scan** workflow (`.github/workflows/ci.yml`).

## 5. Incident Recovery Plan
1. **Contain**:
   - Rotate `JWT_SECRET` and `INTERNAL_API_KEY` on Render and Vercel immediately (invalidates all active sessions).
   - Rotate compromised Supabase DB password or Cloudinary API Secret.
   - If an admin account is compromised, delete or reset its row in `"AdminUser"` and enable TOTP MFA (`/api/admin/auth/mfa/setup`).
2. **Investigate**:
   - Export `"AdminAuditLog"` and Render/Vercel access logs for the incident window.
3. **Recover**:
   - Restore clean database state from Supabase backup if unauthorized modifications occurred.
   - Redeploy verified `main` commit on Render and Vercel.
4. **Post-Incident**:
   - Audit all remaining secrets, review WAF/rate-limit thresholds, and document root cause.

