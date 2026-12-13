# Orbitus Render and Supabase Deployment Runbook

## 1. Deployment order

1. Back up the Supabase database.
2. Apply migrations in order.
3. Set production secrets in Render.
4. Deploy the Next.js service.
5. Verify `/api/health`.
6. Configure `orbitus.study` DNS and HTTPS.
7. Update Supabase Auth redirect URLs.
8. Run smoke tests with admin, reception, accounting, teacher, and student accounts.

## 2. Render service

Use `render.yaml` for the service blueprint.

Required Render settings:

- Runtime: Node
- Build command: `npm ci && npm run build`
- Start command: `npm run start -- -H 0.0.0.0 -p $PORT`
- Health check: `/api/health`
- Environment: `production`
- Plan: paid always-on service for a 5,000+ user school

Set these variables in Render secrets:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_JWT_SECRET`
- `GEMINI_API_KEY` if OrbAI is enabled
- `GROQ_API_KEY` if Groq fallback is enabled
- `NPCI_WEBHOOK_SECRET`
- `ONESIGNAL_REST_API_KEY`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_ADMIN_CHAT_ID`
- `RESEND_API_KEY`
- `BREVO_API_KEY`
- `BREVO_SMTP_PASSWORD`

`SUPABASE_SERVICE_ROLE_KEY`, JWT secrets, AI keys, and webhook secrets must never use `NEXT_PUBLIC_` prefixes.

## 3. Supabase migrations

Apply the SQL files in the Supabase SQL Editor in this order:

1. `database/schema.sql`
2. `database/migrations/02_v1_3_erp_expansion.sql`
3. `database/migrations/03_identity_and_mfa_gateway.sql`
4. `database/migrations/04_multi_tenant_rls_membership.sql`
5. `database/migrations/05_notices_and_circulars.sql`
6. `database/migrations/06_reception_and_accounting_roles.sql`
7. `database/migrations/07_sync_receipts.sql`
8. `database/migrations/08_midyear_enrollment_segments.sql`

After migrations, confirm:

- RLS is enabled on tenant tables.
- `sync_receipts` is tenant-protected.
- `receptionist` and `accountant` roles exist.
- Membership and membership-role records exist for staff accounts.
- Supabase Auth users match public `users.auth_id` values.

## 4. Supabase Auth

Add these redirect URLs:

- `https://orbitus.study/auth/callback`
- `https://www.orbitus.study/auth/callback`

For OAuth providers, verify the callback URL in both Supabase and the provider console.

Enable email confirmation according to the school's account policy. Disable OTP or OAuth methods that are not actively tested.

## 5. Custom domain

In Render:

1. Add `orbitus.study`.
2. Add `www.orbitus.study`.
3. Copy the exact DNS target and certificate instructions.
4. Create the DNS records with the school domain provider.
5. Wait for certificate status to become active.
6. Configure one canonical host: `orbitus.study`.

Before opening the school, confirm that requests to both hosts resolve to the deployed service and redirect cleanly.

## 6. Production verification

Run:

- `npm run build`
- `python -m compileall -q backend`

Then verify:

- `/api/health` returns success.
- Admin can open dashboard, students, fees, notices, and reports.
- Receptionist can open admissions, appointments, visitors, and documents.
- Accountant can open accounting, fees, reconciliation, and reports.
- Teacher cannot open accounting or reception-only routes.
- Student and parent cannot open admissions or fee administration routes.
- Offline attendance and notices queue locally and flush after network recovery.
- Retrying the same sync mutation does not duplicate data.
- A 500 response never includes a secret or Python traceback.

## 7. Rollback

For an application rollback:

1. Redeploy the previous successful Render commit.
2. Restore environment variables from the previous deployment snapshot.
3. Verify `/api/health`.
4. Verify login and role routing.

For a database rollback:

1. Stop writes or place Orbitus in maintenance mode.
2. Restore the Supabase backup taken before migrations.
3. Redeploy the matching application version.
4. Verify data and login.

Do not drop or truncate tenant tables as a rollback shortcut.

## 8. Daily pilot operations

Monitor:

- Render uptime and cold starts
- Supabase auth failures
- Supabase database size and connection usage
- FastAPI health
- Notification delivery
- Sync outbox growth
- User role mismatch reports

Escalate if sync outbox entries remain queued across a full school day or if authentication failures affect more than one role.
