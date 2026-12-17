# ALLORBIT_IMPLEMENTATION_MATRIX.md

## Phase 0 & Phase 1 Audit Summary

AllOrbit is integrated natively inside Orbitus (`/allorbit`) using the existing Next.js 14 App Router, Python FastAPI backend, Supabase PostgreSQL (UUID `school_id` + RLS), and `orbitus-design-system`.

| # | Application | Status | Existing Orbitus Route / Backend Reused | Notes / Next Increment |
|---|---|---|---|---|
| 1 | **Orbit ERP** | `IMPLEMENTED` | `/students`, `/settings`, `backend/api/admin.py`, `backend/api/tenants.py` | Reuses multi-tenant config & mid-year enrollment segments. |
| 2 | **Orbit Accounts** | `IMPLEMENTED` | `/accounting`, `backend/api/finance.py`, `src/app/api/accounting/route.ts` | Expand with full double-entry chart of accounts & trial balance. |
| 3 | **Orbit Admissions** | `IMPLEMENTED` | `/appointments`, `/students`, `backend/api/reception.py` | Reuses admission entry, appointments & duplicate checks. |
| 4 | **Orbit Fees** | `IMPLEMENTED` | `/fees`, `src/app/api/payments/route.ts`, `backend/api/finance.py` | Reuses fee ledgers, receipts & UPI reconciliation. |
| 5 | **Orbit HR** | `PARTIALLY IMPLEMENTED` | `/directory`, `backend/api/hr.py` | Staff directory & HR API exist; leave/appraisal UI pending. |
| 6 | **Orbit Payroll** | `PARTIALLY IMPLEMENTED` | `/reports`, `backend/api/hr.py` | Payroll router exists; payslip & statutory rule UI pending. |
| 7 | **Orbit Office** | `PARTIALLY IMPLEMENTED` | `/workspace` | Workspace exists; ONLYOFFICE/Collabora adapter pending. |
| 8 | **Orbit Drive** | `IMPLEMENTED` | `/vault` | Tenant-isolated document vault & uploads. |
| 9 | **Orbit Attendance** | `IMPLEMENTED` | `/attendance`, `src/app/api/attendance/route.ts`, `backend/api/sync.py` | Includes offline outbox & idempotent `sync_receipts`. |
| 10 | **Orbit Schedule** | `IMPLEMENTED` | `/substitutes`, `backend/api/academics.py` | Timetable & substitute matcher active. |
| 11 | **Orbit Exams** | `IMPLEMENTED` | `/exam-maker`, `src/app/api/quiz/generate/route.ts` | AI-assisted exam generation & marking keys. |
| 12 | **Orbit Library** | `PARTIALLY IMPLEMENTED` | `/resources`, `backend/api/library.py` | FastAPI library router exists; barcode/fine UI pending. |
| 13 | **Orbit Learn** | `IMPLEMENTED` | `/ai`, `src/app/api/ai/chat/route.ts` | Teacher-side OrbAI lesson & syllabus copilot. |
| 14 | **Orbit Connect** | `IMPLEMENTED` | `/notices`, `/chat`, `backend/api/communications.py` | Includes Brevo/Resend email & Telegram webhooks. |
| 15 | **Orbit Meet** | `PARTIALLY IMPLEMENTED` | `/ptm` | PTM scheduling exists; Jitsi/Meet/Zoom link adapter pending. |
| 16 | **Orbit Fleet** | `IMPLEMENTED` | `/driver`, `go-engine/main.go`, `backend/api/telemetry.py` | Live WebSocket GPS telemetry & boarding logs. |
| 17 | **Orbit Sites** | `PARTIALLY IMPLEMENTED` | `/settings`, `backend/api/cms.py` | CMS router & tenant branding exist; full page builder pending. |
| 18 | **Orbit Pay** | `IMPLEMENTED` | `/fees`, `src/app/api/payments/route.ts` | Direct Bharat UPI QR & webhook verification. |
| 19 | **Orbit Secure** | `IMPLEMENTED` | `/visitors`, `/incidents`, `StaffIdleLock` | Gate passes, incident logs & staff desk auto-lock. |
| 20 | **Orbit Compliance** | `REQUIRES INTEGRATION` | `/reports`, `backend/api/reports.py` | UDISE+ / CBSE OASIS export templates pending. |
