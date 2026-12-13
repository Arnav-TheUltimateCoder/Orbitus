# Orbitus Administrator Setup Guide

## 1. Before rollout

Orbitus is configured for 1,000+ user deployments, but the free Render tier is not suitable for guaranteed daily use by 5,000 students and staff. A paid always-on Render service and a Supabase plan sized for concurrent access are recommended.

Before going live:

- Rotate every API key or secret previously stored in a repository or local text file.
- Use unique credentials for production and do not commit `.env.local`.
- Keep at least two school administrator accounts.
- Create a backup and restore owner for the school.

## 2. Render deployment

1. Push the current `main` branch to GitHub.
2. In Render, choose **New > Blueprint**.
3. Select this repository and approve [render.yaml](../render.yaml).
4. Set each `sync: false` environment variable in the Render dashboard.
5. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase.
6. Set `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_JWT_SECRET` only in the server environment.
7. Set AI keys only if AI features will be available to users.
8. Set email, Brevo, Resend, and optional notification keys required by the school.
9. Deploy and confirm `/api/health` returns a successful JSON response.

Render secrets must never be pasted into this guide or the repository.

## 3. Supabase setup

1. Open the Supabase project used by production.
2. Apply migrations in numeric order through the SQL Editor:
   - `database/schema.sql`
   - `database/migrations/02_v1_3_erp_expansion.sql`
   - `database/migrations/03_identity_and_mfa_gateway.sql`
   - `database/migrations/04_multi_tenant_rls_membership.sql`
   - `database/migrations/05_notices_and_circulars.sql`
   - `database/migrations/06_reception_and_accounting_roles.sql`
   - `database/migrations/07_sync_receipts.sql`
   - `database/migrations/08_midyear_enrollment_segments.sql`
3. Confirm Row Level Security is enabled on tenant tables.
4. Create a production database backup policy.
5. Configure Auth redirect URLs:
   - `https://orbitus.study/auth/callback`
   - `https://www.orbitus.study/auth/callback`
6. Add school subdomain callbacks only if subdomain tenants are enabled.

Run `python scripts/verify_phase1_migration.py` before applying the identity migration to verify the SQL.

## 4. Custom domain

1. In Render, add `orbitus.study` as a custom domain.
2. Also add `www.orbitus.study`.
3. Add the exact DNS records Render provides.
4. Wait for certificate provisioning.
5. Redirect `www.orbitus.study` to `orbitus.study`, or keep both as root domains.
6. Update Supabase Auth redirect settings to the verified domain.

Do not use the custom domain until HTTPS and OAuth callbacks are confirmed.

## 5. Initial school account

1. Register the school through `/register`.
2. Sign in with the designated school administrator account.
3. Verify the account appears under the correct school tenant.
4. Confirm the account has `admin` or `super_admin` access only for authorised staff.
5. Create staff, teacher, and student accounts from the approved administration areas.
6. Verify that every test account belongs to the correct school and role.

## 6. School-fair demo

For a safe public demonstration:

- Use clearly labelled demo accounts.
- Preload limited fictional student and timetable data.
- Do not use real attendance, payment, address, health, or parent records.
- Demonstrate login, dashboards, notices, attendance, AI, and one role switch.
- Keep a second account ready in case the first login is slow or expired.
- Use an active paid hosting instance during the fair to avoid cold starts.

## 7. Production checks

Before opening Orbitus to the full school:

- Build succeeds with `npm run build`.
- `/api/health` returns success.
- Root access at `https://orbitus.study` does not create a tenant subdomain.
- Login works by email and Google or Microsoft if enabled.
- Logout and session expiration work.
- Admin, teacher, student, and parent roles cannot access other roles' restricted pages.
- Payments and notifications are tested with real providers in test/sandbox mode first.
- Database backups are recent and a restore drill has been completed.

## 8. Operational monitoring

Monitor:

- Render uptime and error logs
- Supabase database usage, auth errors, and row counts
- Failed email and notification delivery
- Slow API routes and middleware redirect loops
- Storage growth and backup status

For 5,100+ users, increase Render compute and Supabase capacity based on real concurrent usage, not only registered-user count.
