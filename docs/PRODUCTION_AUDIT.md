# Orbitus Production Audit Report

Audit date: 2026-12-10

## Executive summary

Orbitus has moved from a prototype to a substantial school-platform implementation. The frontend, admin, academic, finance, transport, communication, reception, accounting, and offline-sync surfaces are present, and the Next.js production build passes.

Estimated production readiness: **72%**.

This is an implementation and deployment-readiness estimate, not a security certification. The app should not be opened to 5,100+ users until live credentials are rotated, migrations are applied, database permissions are tested, and end-to-end pilot tests pass.

## Verification performed

### Next.js

- `npm run build` completed successfully.
- Next.js reported 78 route entries, including static and dynamic routes.
- `/accounting`, `/appointments`, `/attendance`, `/students`, `/visitors`, `/notices`, `/fees`, `/reports`, `/api/health`, and `/api/sync/batch` are included in the build.
- Remaining build warnings are React Hook dependency warnings; no build or type errors remain.

### Python / FastAPI

- `python -m compileall -q backend` completed successfully.
- Four focused enrollment/withdrawal unittest cases pass.
- `python -m pytest -q backend/tests` could not start because the sandbox denied package access under `C:\Users\Arnav Shesh\AppData\Roaming\Python\Python314\site-packages`.
- The unit test result is therefore **not verified** in this environment.

## Features currently implemented

### Core application

- Next.js 14 App Router
- Supabase authentication and tenant context
- FastAPI modular backend
- Supabase RLS migration set
- Render deployment blueprint
- Custom domain middleware for `orbitus.study`
- Public and protected Next.js routes
- Health endpoints

### Roles

- `admin`
- `teacher`
- `student`
- `parent`
- `driver`
- `receptionist`
- `accountant`

Role-specific navigation, demo entry points, and route guards are implemented for the major reception and accounting workflows.

### Reception

- Student admission screen
- Student search and management
- Visitor pass screen
- Visitor check-in/check-out state
- Appointment scheduling
- Document vault entry

### Accounting

- Fee collection recording
- Receipt summaries
- Payment reconciliation status
- Expense entry and approval
- Daily finance reports
- Dedicated accounting workspace

### Academics and operations

- Dashboards
- Timetable
- Attendance
- Assignments
- Quiz and AI study features
- Notices and circulars
- Communication center
- Transport
- Incidents
- Library
- Vault
- Parent, teacher, student, and staff views

### Production hardening

- JWT-derived FastAPI tenant context
- Role-based FastAPI dependencies
- Tenant ID validation against active memberships
- NPCI webhook secret check
- Admin and reception student admission API
- Role-restricted notices and payment reads
- Production startup environment validation
- Sanitized FastAPI exception payload format
- `.env.example`
- Render blueprint
- Sync receipt migration
- Frontend connection-status indicator
- Offline mutation outbox
- Bulk student CSV import endpoint
- Demo-tenant reset endpoint

## Backend audit result

The FastAPI backend has the following areas:

- Academics
- Communications
- CMS
- Library
- Operations
- HR
- Reports
- Platform
- Telemetry
- Finance
- Admin
- Sync

All original route groups were reviewed and changed to use the central tenant context or a specific public/provider exception where appropriate. The platform routes use a superadmin dependency.

Important backend limitation:

- The FastAPI tests could not import dependencies in this sandbox, so route behavior should be tested in a normal Python environment before deployment.

## Database and migration status

Migration files 02 through 07 exist.

Migration 07 adds idempotent `sync_receipts` keyed by `mutation_id`, tenant, user, entity type, and payload.

Migration 08 adds dated enrollment segments, academic-year summaries, roster filtering helpers, division-transfer RPC, and withdrawal/TC RPC.

Before deployment:

1. Apply migrations in numeric order.
2. Verify RLS is enabled.
3. Verify every tenant table is isolated by `school_id` or a tenant join.
4. Verify `receptionist` and `accountant` membership roles exist.
5. Verify the demo accounts are created for the demo tenant.

## High-priority unresolved items

### 1. Credential rotation

Live-looking credential values were previously stored in repository-local files and must be treated as exposed.

Required actions:

- Rotate Gemini and Groq keys.
- Rotate Supabase service-role, JWT, and anon values if exposed beyond secure hosting.
- Rotate Resend, Brevo, OneSignal, Telegram, and NPCI secrets.
- Update Render environment variables with new values.
- Remove old credentials from shell history, screenshots, and chat exports.

Status: **Action required outside the code environment**

### 2. Full route-level testing

Not every FastAPI route has a passing runtime test.

Required test groups:

- Unauthenticated 401 responses
- Wrong role 403 responses
- Cross-tenant 403 responses
- Receptionist student and visitor access
- Accountant fee access
- Parent/student read-only restrictions
- Duplicate sync mutation ID behavior
- Invalid CSV rows
- Demo reset rejection outside demo tenants

Status: **Not verified**

### 3. Bulk CSV import

The CSV endpoint validates headers and numeric roll numbers and attempts tenant-scoped student and parent creation.

Remaining work:

- Resolve class and section IDs reliably across Supabase response shapes.
- Define duplicate admission/import behavior.
- Add downloadable CSV template.
- Add UI progress, line-by-line results, and partial success handling.
- Test 500-row and 5,000-row imports.

Status: **Implemented; pilot validation needed**

### 4. Demo reset

The demo reset endpoint restricts itself to tenants marked `config.demo = true`, and removes attendance, invoices, notices, and visitors.

Remaining work:

- Add a complete baseline seed for every demo module.
- Return exact reset counts.
- Add a confirmation step and audit log.
- Test reset idempotency.

Status: **Implemented; baseline reset incomplete**

### 5. Offline grades

The sync outbox accepts attendance, notice, and grade mutations. Attendance and notices are processed server-side. Grade mutations are currently retained in `sync_receipts` but not applied to a grades table because no consistent grade table exists in the current schema.

Status: **Partial**

### 6. Rate limiting and abuse protection

Authentication, registration, webhook, and CSV endpoints should receive production rate limits.

Status: **Not implemented**

### 7. Production PDF and payments

PDF endpoints and payment routes exist but should be run with real tenant data and sandbox provider credentials before launch.

Status: **Pilot validation required**

### 8. UI and network polish

The connection indicator exists and attendance/notices queue locally. Remaining UI polish:

- eliminate React Hook dependency warnings
- test mobile layouts at school Wi-Fi and tablet widths
- test outbox with browser restart and stale network
- test cold starts at the Render free/paid tier
- replace remaining mocked dashboard metrics where real data is absent

## Readiness by area

| Area | Status | Readiness |
| --- | --- | --- |
| Frontend build | Passing | 95% |
| Role and tenant model | Implemented, runtime tests pending | 72% |
| Supabase migrations | Present, production application pending | 70% |
| Reception workflows | Implemented | 78% |
| Accounting workflows | Implemented | 72% |
| Attendance | Local plus Supabase sync; alert claims corrected | 78% |
| Enrollment transfer and withdrawal | Migration, APIs, UI modals, and 4 focused unit tests implemented | 70% |
| Notices | Local plus API and sync; role restrictions added | 78% |
| Bulk CSV import | Implemented; UI and scale testing pending | 55% |
| Demo reset | Implemented; baseline and audit incomplete | 55% |
| Offline sync | Implemented for queue and idempotency receipt | 68% |
| Secret hygiene | Sanitized known repository files; key rotation required | 45% |
| Deployment configuration | Render and runbook prepared | 75% |
| Automated tests | Sandbox-blocked Python tests | 20% |
| School pilot operations | Runbook and launch checklist present | 70% |

## Recommended launch sequence

1. Rotate every live credential and update Render.
2. Apply migrations 02 through 07 to Supabase.
3. Run database RLS and role tests.
4. Run a Python test environment outside the blocked package path.
5. Complete bulk-import UI and grade-table decision.
6. Add rate limiting.
7. Deploy to Render using a paid always-on plan.
8. Configure `orbitus.study` and Supabase OAuth redirects.
9. Run the staff launch checklist.
10. Use a 30-day pilot with fictional data before unrestricted student access.
