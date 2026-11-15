# PLAN.md — Implementation Roadmap & Quality Gates: Orbitus Platform

## 1. Project Objectives & Release Milestone

The goal of this development cycle is to transition Orbitus from an interactive frontend prototype to a production-verified, fully governed school management platform.

### Milestone 1.0 Acceptance Criteria:
1. All six core documentation blueprints (`PRD`, `TRD`, `APP_FLOW`, `DESIGN_BRIEF`, `SCHEMA`, `PLAN`) are formally accepted.
2. Full Supabase PostgreSQL relational migration covering all 11 school modules with strict Row-Level Security (RLS) policies.
3. School ID + Passcode credential sign-in operational across all four roles (`student`, `teacher`, `parent`, `admin`).
4. Live bus transit streaming operational via driver mobile web geolocation.
5. Direct UPI payment intent generation with instant digital receipt compilation.
6. Multi-curriculum OrbAI exam generator supporting dynamic school settings.
7. Zero build errors (`npm run build`), zero type errors (`npx tsc --noEmit`), and zero violations of the banned vocabulary policy.

---

## 2. Phase Breakdown & Execution Waves

### Phase 1: Governance & Blueprint Approval (Current Phase)
* **Tasks:**
  * Draft and approve `PRD.md`, `TRD.md`, `APP_FLOW.md`, `DESIGN_BRIEF.md`, `SCHEMA.md`, and `PLAN.md`.
  * Establish governance files: `.agents/TASK_BOARD.md`, `.agents/COORDINATION.md`, `.agents/AGENT_ROLES.md`, `.agents/QUALITY_GATES.md`, and `.agents/MEMORY.md`.
* **Gate Check:** Documentation Gate passes.

### Phase 2: Database Schema & Migration Execution
* **Tasks:**
  * Author SQL migration `docs/schema/002_extended_lifecycle.sql` containing all tables, indexes, and foreign keys specified in `SCHEMA.md`.
  * Write RLS security policies partitioning read/write access per role.
  * Provide seed data fixtures for demo schools, sample houses, menu items, and fee structures.
* **Verification:** Run SQL syntax checks and schema constraint tests.

### Phase 3: Authentication & Middleware Consolidation
* **Tasks:**
  * Implement School ID (`SCH-2026-XXXX`) / Employee ID (`EMP-XXXX`) verification route handler (`/api/auth/verify-id`).
  * Enforce role-based routing in `src/middleware.ts` using verified session cookies.
  * Connect login portal to authenticate against `school_members` table.
* **Verification:** Unit tests verifying access control boundaries and session expiration.

### Phase 4: Core Operational Workflows (Transit & UPI Fees)
* **Tasks:**
  * Refactor bus transit route handler to ingest real geolocation coordinates from mobile web drivers.
  * Wire parent map HUD to subscribe to live coordinates via Supabase Realtime channel.
  * Wire zero-fee UPI QR generation and digital receipt rendering in `/fees`.
* **Verification:** Latency verification < 2 seconds for transit updates; verified receipt PDF export.

### Phase 5: Multi-Curriculum OrbAI Studio
* **Tasks:**
  * Extend `/api/ai/chat` system prompt to condition exam generation on the school's configured curriculum board (CBSE, ICSE, IB, Cambridge, State Board).
  * Build printable exam paper view with Section A (MCQs), Section B (Short Answers), Section C (Derivations), and marking keys.
  * Provide Socratic tutoring fallback handling on OpenRouter / Groq.
* **Verification:** Test paper generation across 3 subjects; verify structure compliance.

### Phase 6: Daily School Operations Integration
* **Tasks:**
  * Wire Smart Canteen tray pre-orders with daily spending limit enforcement.
  * Wire Clinic visit logging with instant guardian notifications.
  * Wire Substitute teacher allocation based on department and free periods.
  * Wire House Cup merit points log and real-time standings ribbon.
* **Verification:** Integration tests verifying cross-module status updates.

### Phase 7: Verification, Quality Gates & Memory Logging
* **Tasks:**
  * Run complete type check (`npx tsc --noEmit`).
  * Run Next.js production build (`npm run build`).
  * Scan all files for strict compliance with the zero forbidden terms policy.
  * Append completion log to `/.agents/MEMORY.md` and update `/.agents/TASK_BOARD.md`.

---

## 3. Risk Mitigation & Defect Recovery

| Risk | Impact | Mitigation Strategy |
|---|---|---|
| **RLS Policy Misconfiguration** | Potential unauthorized data exposure between students or parents. | All RLS policies test against explicit `auth.uid()` checks and linked guardian IDs before merging. |
| **GPS Geolocation Interruption** | Driver phone screen locks or loses cell connectivity during route. | Driver web app maintains last-known coordinate and visual reconnect banner; parent map displays "Signal Paused" timestamp. |
| **AI Rate Limit / Outage** | Exam generation or study tutor temporarily unavailable. | Automatic failover from OpenRouter Google Gemini models to Groq LPU endpoints (`qwen/qwen3.8-27b`). |
| **Accidental Terminology Violation** | Introduction of banned terms in code or copy. | Automated PowerShell regex scans executed before declaring any task complete. |
