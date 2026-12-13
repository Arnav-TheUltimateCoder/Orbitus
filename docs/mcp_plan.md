# Orbitus MCP Server — Architecture & Implementation Plan

## 1. Overview & Goals

The **Orbitus MCP Server** exposes the Orbitus Digital Campus Platform over the **Model Context Protocol (MCP)** so AI clients (Antigravity, Cursor, Claude Desktop, and internal `OrbAI` agents) can safely query campus data, generate briefings, and execute role-gated workflows across tenants.

### Design Principles
- **Multi-Tenant First:** Every request resolves an explicit `TenantContext` (`school_id`, `roles`, `is_superadmin`) via shared authorization services. MCP data access always applies explicit tenant filters; the current Supabase service-role client bypasses RLS.
- **Zero-Trust Mutations:** Read tools are annotated with `readOnlyHint: true`. High-impact or bulk mutations (`promote_batch`, `shuffle_sections`, `withdraw_student`, `demo_reset`, `approve_institution`) require `dry_run: true` previews by default and `destructiveHint: true` annotations.
- **Full Auditability:** Tenant-scoped calls are logged to `audit_logs`; authentication and tenant failures are recorded in `security_events`. Audit data never contains bearer tokens or raw sensitive inputs.
- **Single Source of Truth:** Reuse shared authorization and domain services. FastAPI route handlers are transport adapters, not MCP-callable services.

---

## 2. Transport & Runtime Architecture

### Recommended Stack: Python (`mcp` / `FastMCP`)
Keeping the MCP server in `backend/mcp_server/` allows reuse of:
- Shared identity and tenant resolution extracted from `backend/core/security.py`
- `backend/core/config.py` (`get_supabase`, `ALLOWED_ORIGINS`, `logger`)
- Domain services called by both FastAPI routers and MCP tool adapters

### Dual-Transport Support
1. **`stdio` Transport (Local Dev & Admin CLI):**
   - Configured with a user Supabase access token in `ORBITUS_API_TOKEN` and `ORBITUS_TENANT_SLUG` (or `ORBITUS_SCHOOL_ID`) environment variables. Never use the service-role key as a client token.
   - Ideal for local Antigravity, Cursor, and Claude Desktop sessions.
2. **Streamable HTTP (`/mcp`) (Remote & Cloud Agents):**
   - Mounted directly on the FastAPI app in `backend/main.py`.
   - Authenticates each request via `Authorization: Bearer <jwt>` and `X-School-ID` / `X-Tenant-Slug` headers; never store the caller identity in process-global state.

```text
MCP Client (Antigravity / Cursor / Claude Desktop / OrbAI)
   │  stdio (env token) OR Streamable HTTP (/mcp + Bearer JWT + X-School-ID)
   ▼
Orbitus MCP Server (backend/mcp_server/server.py)
   ├─ Auth & Tenant Guard  ──▶ backend/core/security.py
   ├─ Audit Hooks          ──▶ audit_logs & security_events
   └─ Domain Adapters      ──▶ Supabase (explicit tenant filters; RLS defense-in-depth) + shared services + go-engine
```

---

### Orbitus-Specific Integration Constraints
- `backend/core/config.py` initializes Supabase with `SUPABASE_SERVICE_ROLE_KEY`. Queries made with this client bypass RLS, so each MCP query and mutation must constrain records to the resolved `school_id`; student/parent tools must additionally enforce self/ward scope.
- `backend/api/*.py` currently exposes FastAPI route handlers that use `Depends(require_tenant_context(...))`. MCP adapters must not call these handlers directly or depend on FastAPI injecting their parameters. Extract shared domain operations that accept an explicit `TenantContext`, then call them from both transports.
- `audit_logs.school_id` is non-null. Record calls that have a validated tenant there; record failures before tenant resolution in `security_events`. The `audit_logs.session_id` column references the application's `sessions.id`, so an opaque MCP transport session ID must not be written into that column.
- Confirm migration `03_identity_and_mfa_gateway.sql` is applied before relying on `audit_logs.session_id`, `actor_email`, or `status`; these fields are added by that migration rather than the base table definition.
- Keep authorization and audit enforcement in server code. MCP annotations such as `readOnlyHint` and `destructiveHint` are client-facing metadata, not access controls.

## 3. Authentication, Multi-Tenancy & RBAC

### Auth Flow
- **Primary:** Validate the Supabase JWT, resolve `AuthenticatedUser`, and select an authorized tenant using shared functions extracted from `backend/core/security.py`. FastAPI dependencies remain thin wrappers around those functions; MCP resolves the same context from transport credentials and tenant headers/config.
- **OAuth2 (Future Hardening):** Upgrade `src/app/api/oauth/token/route.ts` from its mock response to issue scoped JWTs with explicit MCP scopes (e.g., `read:academics`, `write:attendance`, `admin:lifecycle`) bound to a `membership_id`.

### Tenant Resolution Rules
1. Read `X-School-ID` or `X-Tenant-Slug` (or `ORBITUS_SCHOOL_ID` / `ORBITUS_TENANT_SLUG` in `stdio`).
2. Verify an active row in `memberships` (`status = 'active'`) for `(user_id, school_id)`.
3. Resolve effective roles from `membership_roles` -> `roles`.
4. Reject cross-tenant requests with HTTP 403 / MCP authorization error unless `is_superadmin = True`.
5. Revalidate the selected membership and tenant-scoped roles on every tool/resource call. Never accept `school_id` as an ordinary tool argument or merge roles from different memberships.

### Role Matrix
- **SuperAdmin (`is_superadmin`):** `platform` tools (`list_schools`, `get_platform_analytics`, `approve_institution`).
- **School Admin / Principal:** Full tenant read/write, lifecycle mutations (`dry_run` guarded), HR/payroll summaries, announcements.
- **Teacher:** Classes/sections, assignments, quizzes, attendance, student progress, substitution view.
- **Accountant:** Invoices, fee summaries, payment/receipt lookups.
- **Receptionist:** Visitors, PTM appointments, campus incidents.
- **Librarian:** Book catalog search, issue/return tracking.
- **Student / Parent:** Self/ward-scoped deadlines, attendance, notices, and transport status only.

The role matrix is a policy target, not a substitute for checking the roles actually resolved for the selected membership. Every tool must declare its allowed roles and any record-level self/ward restriction.

---

## 4. MCP Primitives Specification

### 4.1 Resources (`orbitus://`)
Read-only, attachable context URIs for LLMs:

| URI | Backing Tables / Modules | Description |
| :--- | :--- | :--- |
| `orbitus://tenant/current` | `schools`, `tenant_configs`, `academic_years`, `school_website_settings` | Active school metadata, policy flags, academic year, and branding. |
| `orbitus://academics/structure` | `classes`, `sections`, `subjects`, `timetable_slots` | Class/section hierarchy and weekly timetable for the active school. |
| `orbitus://academics/student/{student_id}` | `students`, `enrollments`, `attendance`, `assignment_submissions` | Student profile, current division, attendance summary, and pending deadlines. |
| `orbitus://comms/notices` | `notices`, `announcements` | Active circulars and announcements for the tenant. |
| `orbitus://transport/fleet` | `buses`, `routes`, `route_stops`, `bus_telemetry` | Fleet roster, routes, and latest telemetry from `go-engine`. |
| `orbitus://security/my-permissions` | `memberships`, `membership_roles`, `roles`, `permissions` | Current user's active school, roles, and allowed scopes. |

### 4.2 Tools (Grouped by Domain)

#### Identity & Tenant
- `get_my_context()` `[readOnly]` — Returns `AuthenticatedUser`, active `school_id`, and all `memberships` / `roles`.
- `switch_tenant(school_id?, tenant_slug?)` — Validates membership and switches the active MCP session tenant.

#### Academics (`backend/api/academics.py`, `src/app/api/v1/student/deadlines`)
- `list_students(class_id?, section_id?, search?, limit=50)` `[readOnly]`
- `get_student_deadlines(student_id)` `[readOnly]`
- `list_assignments(class_id?, subject_id?)` `[readOnly]`
- `create_assignment(title, class_id, subject_id, due_date, description)`
- `get_attendance_summary(date?, class_id?, section_id?)` `[readOnly]`
- `mark_attendance(date, section_id, records)` `[idempotent]`

#### Admin & Student Lifecycle (`backend/api/admin.py`, `backend/api/reception.py`)
- `transfer_student_division(student_id, target_section_id, effective_date, dry_run=true)` `[destructive]`
- `promote_student_batch(from_academic_year_id, to_academic_year_id, rules, dry_run=true)` `[destructive]`
- `shuffle_sections(class_id, strategy, dry_run=true)` `[destructive]`
- `withdraw_student(student_id, reason, effective_date, dry_run=true)` `[destructive]`

#### Reception & Operations (`backend/api/operations.py`, `backend/api/reception.py`)
- `list_visitors(date?, status?)` `[readOnly]`
- `checkin_visitor(name, phone, purpose, host_user_id)`
- `list_ptm_appointments(event_id?, teacher_id?)` `[readOnly]`
- `list_incidents(status?, severity?)` `[readOnly]`

#### HR & Substitutions (`backend/api/hr.py`, `database/migrations/09_tenant_policy_and_substitutions.sql`)
- `list_employees(department_id?, role?)` `[readOnly]`
- `list_staff_absences(date)` `[readOnly]`
- `suggest_and_assign_substitution(absence_id, timetable_slot_id, substitute_teacher_id, dry_run=true)`
- `get_payroll_summary(month, year)` `[readOnly]` *(Admin / Accountant only)*

#### Finance & Reports (`backend/api/finance.py`, `backend/api/reports.py`)
- `list_invoices(student_id?, status?)` `[readOnly]`
- `get_fee_collection_summary(from_date, to_date)` `[readOnly]`
- `get_print_url(type: "invoice" | "report_card", id)` `[readOnly]`

#### Library, Communications & Transport (`library.py`, `communications.py`, `telemetry.py`, `go-engine/`)
- `search_books(query)` `[readOnly]`
- `issue_book(book_id, user_id, due_date)`
- `list_announcements()` `[readOnly]`
- `publish_announcement(title, body, target_roles, dry_run=true)`
- `get_bus_live_status(bus_id?)` `[readOnly]`
- `report_bus_delay(bus_id, route_id, delay_minutes, reason)`

#### Platform SuperAdmin (`backend/api/platform.py`, `backend/api/tenants.py`)
- `list_schools()` `[readOnly]` *(SuperAdmin only)*
- `get_platform_analytics()` `[readOnly]` *(SuperAdmin only)*
- `approve_institution(institution_id, dry_run=true)` `[destructive]` *(SuperAdmin only)*

### 4.3 Prompts (Reusable Workflows)
1. **`daily-campus-briefing`** (`date`) — Aggregates attendance, staff absences, visitors, open incidents, and bus delays for Principals/Admins.
2. **`substitution-planner`** (`date`) — Cross-references `staff_absences` with `timetable_slots` to propose conflict-free substitute assignments (`dry_run=true` first).
3. **`student-360-review`** (`student_id`) — Combines student profile, attendance, assignment deadlines, and authorized fee status for PTM prep.
4. **`fee-reminder-draft`** (`overdue_days`) — Summarizes overdue `invoices` and drafts segmented parent reminders without leaking cross-student PII.

---

### Phase 1 Tool Readiness
- `list_assignments` and `list_announcements` can build on existing read behavior in `backend/api/academics.py` and `backend/api/communications.py`, after extracting shared domain services.
- `list_students`, `get_attendance_summary`, and `get_bus_live_status` do not currently have corresponding Python GET handlers. Implement tenant-scoped query services for them and verify their table/column contracts before registering the tools.
- Keep personal, financial, and student records out of tool results unless both role and record-level scope allow them. Return bounded result sets with explicit pagination/limits and minimal fields.

## 5. Proposed Directory Layout

```text
backend/
└── mcp_server/
    ├── __init__.py
    ├── server.py          # FastMCP instance, stdio entrypoint & /mcp HTTP mount
    ├── context.py         # Token -> AuthenticatedUser + TenantContext resolution
    ├── audit.py           # Tool invocation logger -> audit_logs
    ├── services/          # Shared domain operations with explicit TenantContext
    ├── resources.py       # orbitus:// resource handlers
    ├── prompts.py         # Workflow prompt templates
    └── tools/
        ├── __init__.py
        ├── academics.py
        ├── admin.py
        ├── finance.py
        ├── hr.py
        ├── library.py
        ├── operations.py
        ├── platform.py
        └── transport.py
```

---

## 6. Phased Implementation Roadmap

### Phase 1: Foundation & Read-Only MVP
1. Add and pin a tested `mcp` SDK version compatible with the existing FastAPI/Starlette stack.
2. Extract token validation, user resolution, and tenant/role selection into reusable functions in `backend/core/security.py`; keep current FastAPI dependencies as wrappers and have `backend/mcp_server/context.py` call the shared functions.
3. Extract shared read operations into `backend/mcp_server/services/` (or the existing domain service layer), with `TenantContext` passed explicitly. Enforce tenant and self/ward filters because the Supabase service-role client bypasses RLS.
4. Implement `backend/mcp_server/audit.py`: use `audit_logs` after tenant resolution and `security_events` for pre-tenant auth failures; never log tokens or raw sensitive arguments. Do not register mutations until audit and mutation writes can be atomic.
5. Implement the `stdio` server and the read-only tools `get_my_context`, `list_assignments`, `list_students`, `get_attendance_summary`, `list_announcements`, and `get_bus_live_status`, plus `orbitus://tenant/current`. Build the missing student, attendance, and bus queries as tenant-scoped services; verify table/column contracts before exposing them.
6. Add focused tests in `backend/tests/test_mcp_context.py` for invalid credentials, tenant mismatch, inactive/missing membership, cross-tenant isolation, role denial, self/ward restrictions, and audit behavior.

### Phase 2: Operational Write Tools & `dry_run` Safety
1. Add write tools with `dry_run=true` defaults (`create_assignment`, `mark_attendance`, `checkin_visitor`, `suggest_and_assign_substitution`, `publish_announcement`).
2. Add high-privilege admin lifecycle tools (`transfer_student_division`, `promote_student_batch`, `shuffle_sections`, `withdraw_student`).
3. Implement `resources.py` and `prompts.py` (`daily-campus-briefing`, `substitution-planner`, `student-360-review`).
4. Treat `dry_run` and annotations as safeguards, not authorization. Require explicit execution after a preview; high-impact writes also need a short-lived, tenant/user/payload-bound confirmation. Persist each mutation and its audit row atomically.

### Phase 3: Remote HTTP Mount & OAuth Hardening
1. Mount Streamable HTTP `/mcp` in `backend/main.py` with CORS and rate limiting.
2. Replace mock logic in `src/app/api/oauth/token/route.ts` with real scoped JWT issuance for external MCP clients.
3. Add client config examples (`.vscode/mcp.json` / `mcp_config.json`) for Antigravity, Cursor, and Claude Desktop.
