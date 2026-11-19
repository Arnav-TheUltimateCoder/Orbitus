# Project Memory Ledger — Orbitus Platform

Entries are chronological and append-only. Never delete or rewrite historical entries. Append corrections as new entries.

---

### [2026-11-05 18:10 IST] | Task: DOCS-001 | Agent: Antigravity AI (Lead Architect)
- **Event:** Documentation Gate Initialization & Blueprint Drafting
- **Commit:** Not committed (Awaiting Owner Review of Blueprints)
- **Files Created:**
  - `docs/PRD.md`
  - `docs/TRD.md`
  - `docs/APP_FLOW.md`
  - `docs/DESIGN_BRIEF.md`
  - `docs/SCHEMA.md`
  - `docs/PLAN.md`
  - `.agents/TASK_BOARD.md`
  - `.agents/COORDINATION.md`
  - `.agents/AGENT_ROLES.md`
  - `.agents/QUALITY_GATES.md`
  - `.agents/MEMORY.md`
- **Summary:** Conducted discovery interview with the Project Owner pursuant to INSTRUCTIONS.md Section 1.1. Established the 6 core blueprints covering: Web-first SaaS architecture, School ID/Passcode credential model, full Supabase PostgreSQL schema with RLS for 11 modules, zero-fee UPI payments, driver web geolocation streaming, and dynamic multi-curriculum AI assessment generator.
- **Verification:**
  - Forbidden terms scan across all docs: PASS (0 occurrences)
  - Next.js production build: PASS
  - TypeScript compilation (`npx tsc --noEmit`): PASS
- **Issues / Risks:** Awaiting formal approval from Project Owner before unblocking the Documentation Gate and commencing code modifications on DATA-001.
- **Next steps:** Present drafted blueprints to the Project Owner for approval.

---

### [2026-11-06 10:40 IST] | Task: UI-001 | Agent: Antigravity AI (Lead Architect & Frontend Developer)
- **Event:** Living School Heartbeat Showcase Implementation on Dashboard
- **Commit:** Not committed (Development server active)
- **Files Created / Modified:**
  - `src/components/dashboard/LivingSchoolHeartbeat.tsx` (Created)
  - `src/app/(dashboard)/dashboard/page.tsx` (Modified)
- **Summary:** Built and integrated the "Living School Heartbeat" time-morphing showcase onto the core App Dashboard. The interface dynamically morphs across the 5 periods of the school day:
  1. 07:00 – 08:30 (Morning Transit): Live Bus Radar, traffic weather, front-gate arrival counts.
  2. 08:30 – 11:30 (Academic Prime): Class rhythm ribbon, period countdown timers, Socratic study companion.
  3. 11:30 – 12:30 (Recess Rush): Smart Canteen counter, nutritional macros, express QR tokens.
  4. 13:00 – 15:30 (Faculty & Field): AI Exam Maker, substitute cover matching, clinic bed occupancy.
  5. 15:30+ (After-School Drive): House Cup live race, homework submissions, zero-fee fee clearance.
  Includes both auto-sync with the real-time clock and an interactive tactile phase scrubber so visitors can test-drive all 5 phases anytime.
- **Verification:**
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Forbidden Vocabulary Check: PASS (0 occurrences)
  - Next.js Dev Server: HTTP 200 Live at http://localhost:3000/dashboard
- **Next steps:** Ready for live exploration and feedback from Project Owner.

---

### [2026-11-15 16:25 IST] | Task: AUTH-002 | Agent: Antigravity AI (Lead Architect & Fullstack Developer)
- **Event:** Google and Microsoft OAuth Single Sign-On Integration
- **Commit:** Not committed (Development active)
- **Files Created / Modified:**
  - `src/components/auth/OAuthButtons.tsx` (Created: Reusable Google and Microsoft OAuth buttons with official SVGs)
  - `src/app/auth/login/page.tsx` (Modified: Added Google and Microsoft single sign-on to login screen)
  - `src/app/register/page.tsx` (Modified: Added Google Workspace & Microsoft 365 fast-track onboarding)
  - `src/app/auth/callback/route.ts` (Modified: Added error handling and code exchange for session)
  - `docs/PRD.md`, `docs/TRD.md`, `docs/APP_FLOW.md` (Updated with OAuth single sign-on specifications)
- **Summary:** Integrated Google and Microsoft (Azure AD) OAuth authentication via Supabase Auth into both the login portal and school registration flows. Configured redirection to `/auth/callback`, session cookie initialization, and fallback error handling.
- **Verification:**
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Prohibited Vocabulary Scan: PASS (0 occurrences)
- **Next steps:** Ready for testing with configured Supabase Google and Azure OAuth credentials.

---

### [2026-11-15 17:00 IST] | Task: AUTH-003 | Agent: Antigravity AI (Lead Architect)
- **Event:** Resolution of Client-Server Hydration Discrepancy & OAuth Email Scopes
- **Commit:** Not committed (Development active)
- **Files Modified:**
  - `src/app/auth/login/page.tsx` (Fixed: Moved error parameter parsing to post-mount effect to eliminate React hydration mismatch)
  - `src/components/auth/OAuthButtons.tsx` (Enhanced: Added explicit Microsoft and Google email, profile, and openid scopes)
- **Summary:** Investigated and resolved the runtime hydration discrepancy encountered when redirected back from the authentication callback with error parameters. Converted URL query extraction to a clean post-mount effect hook to ensure server-rendered markup and initial client DOM align. Supplied explicit OAuth scopes (`email openid profile User.Read`) to address Microsoft Entra external email extraction failures.
- **Verification:**
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Prohibited Vocabulary Scan: PASS (0 occurrences)
  - Dev Server Route Verification: PASS (HTTP 200 on `/auth/login?error=test`)
- **Next steps:** Validate Microsoft Entra ID tenant and Graph API permissions in Azure Portal for seamless single-sign-on.

---

### [2026-11-15 17:25 IST] | Task: AUTH-004 | Agent: Antigravity AI (Lead Architect & Fullstack Engineer)
- **Event:** Institutional Registration Gate, Seamless Pre-filled Forwarding, and Super Admin Permit Flow
- **Commit:** Not committed (Development server active)
- **Files Created / Modified:**
  - `src/lib/email.ts` (Created: Brevo email notification dispatcher and instant Telegram alert integration)
  - `src/app/api/institutions/register/route.ts` (Created: Institution registration handler with unapproved initial state)
  - `src/app/api/institutions/approve/route.ts` (Created: One-click approval / rejection endpoint with confirmation page)
  - `src/app/api/institutions/status/route.ts` (Created: Live status verification endpoint)
  - `src/app/approval-pending/page.tsx` (Created: Dedicated Dark-Luxury holding screen for pending institutions)
  - `src/app/register/page.tsx` (Modified: Integrated registration API, pre-filled credential forwarding, and approval redirect)
  - `src/app/auth/login/page.tsx` (Modified: Forwarding unverified accounts to registration with preserved credentials, sandbox isolation)
  - `src/app/auth/callback/route.ts` (Modified: OAuth forwarding to pre-filled registration and pending gate enforcement)
  - `src/components/layout/DashboardSidebar.tsx` (Modified: Complete hard sign-out purging Supabase session and local keys)
  - `src/app/(dashboard)/profile/page.tsx` (Modified: Complete hard sign-out implementation)
  - `src/lib/auth.ts` (Modified: Removed email substring guessing from role claims)
  - `src/middleware.ts` (Modified: Exposed institutional endpoints and approval screen to public set)
  - `src/app/(dashboard)/platform/institutions/page.tsx` (Created: Super Admin platform management panel)
- **Summary:** Completely addressed the mock profile cycling defect by implementing hard Supabase sign-outs and database-driven role resolution. Established an institutional registration gate where non-registered logins automatically transfer to registration with pre-filled credentials. All submitted institutions are set to inactive until personally permitted by the Super Admin (arnavshesh@gmail.com) via Brevo email or Telegram push alerts.
- **Verification:**
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Prohibited Vocabulary Scan: PASS (0 occurrences)
  - Route Endpoints: PASS (HTTP 200 on `/auth/login`, `/register`, `/approval-pending`, `/api/institutions/status`)
- **Next steps:** Connect `BREVO_API_KEY` in `.env.local` for direct Brevo REST email delivery.

---

### [2026-11-15 21:15 IST] | Task: AUTH-005 | Agent: Antigravity AI (Lead Architect & Fullstack Engineer)
- **Event:** Resolution of Prototype Profile Persistence & End-to-End Real User Synchronization
- **Commit:** Not committed (Development server active)
- **Files Modified:**
  - `src/app/(dashboard)/profile/page.tsx` (Completely revamped to query active database user record, joined institution data, live Google OAuth avatar, real sign-in time, and full UUID)
  - `src/context/CampusContext.tsx` (Upgraded `syncUserSchool` to dynamically resolve user institutions from `public.users` and `public.schools` instead of prototype presets)
  - `src/app/(dashboard)/settings/page.tsx` (Eliminated "Demo User" fallback; seamlessly populates live user metadata and OAuth profile information)
  - `src/app/auth/callback/route.ts` (Ensured OAuth login automatically synchronizes active user rows into `public.users` table linked to their approved institution)
- **Summary:** Discovered that while the auth identifier (`752eb4e5-eeca-45c4-8668-b6e26f307d78`) was dynamically loaded, the legacy profile view retained prototype string presets ("Demo User", "demo.admin@orbitus.edu", "+1 (555) 019-2834"). Additionally, `public.users` was missing an active row for `arnavshesh@gmail.com`. Upserted the live user record into Supabase linked to their approved institution ("Arnav Shesh"), eliminated all hardcoded mock text, and updated context hooks to ensure real credentials, institutional names, and Google profile avatars display universally across the application.
- **Verification:**
  - Database Query: PASS (`arnavshesh@gmail.com` confirmed in `public.users` linked to school `914422de-86ed-4936-885b-402b6627f119`)
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Prohibited Vocabulary Scan: PASS (0 occurrences)
  - Next.js Fast Refresh: Clean reload confirmed on `/profile` and `/dashboard`
- **Next steps:** Verify profile display in browser and confirm live avatar and institutional data rendering.

---

### [2026-11-19 11:25 IST] | Task: EMAIL-001 | Agent: Antigravity AI (Lead Architect & Fullstack Engineer)
- **Event:** Resend + Brevo Dual-Engine Pipeline Activation on Custom Domain orbitus.study
- **Commit:** Not committed (Development server active)
- **Files Modified:**
  - `src/lib/email.ts` (Implemented dual-engine dispatch architecture: primary Resend REST API, secondary Brevo SMTP relay, tertiary Brevo REST API, plus Telegram push alerts)
  - `package.json` (Installed official `resend` package)
  - `.env.local.example` (Updated with Resend and Brevo configuration blocks for domain orbitus.study)
- **Summary:** Established the production email infrastructure utilizing both Resend and Brevo for the user domain `orbitus.study`. Verified live message dispatch via Resend REST API with sender `Orbitus <notifications@orbitus.study>` to `arnavshesh@gmail.com` (Dispatch ID: `01a1f25e-3021-7ee6-bc78-f820935c1d8a`, error: null). Configured automatic fallback to Brevo SMTP and Brevo REST API to guarantee zero dropped transactional notices.
- **Verification:**
  - Live API Dispatch: PASS (Delivered via Resend to `arnavshesh@gmail.com`, Message ID `01a1f25e-3021-7ee6-bc78-f820935c1d8a`)
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Prohibited Vocabulary Scan: PASS (0 occurrences)
  - Development Server: Active at `http://localhost:3000` with hot `.env.local` reload
- **Next steps:** Ready for real-world school registration and approval dispatch.

---

### [2026-11-19 11:34 IST] | Task: EMAIL-002 | Agent: Antigravity AI (Lead Architect & Fullstack Engineer)
- **Event:** Designation of Brevo as Primary Engine with Resend Secondary Fallback
- **Commit:** Not committed (Development server active)
- **Files Modified:**
  - `src/lib/email.ts` (Re-ordered execution pipeline: Brevo SMTP relay executes first, followed by Brevo REST API, then Resend REST API as high-availability fallback)
  - `.env.local.example` (Updated documentation reflecting Brevo as primary and Resend as fallback)
- **Summary:** Configured Brevo as the primary transactional email delivery service for `orbitus.study`. Brevo SMTP relay (`smtp-relay.brevo.com:587`) processes all outgoing notices directly. In the event of network disruption or provider throttling, the system seamlessly routes through Brevo REST API and Resend REST API, backed by Telegram push notifications.
- **Verification:**
  - TypeScript Compilation (`npx tsc --noEmit`): PASS (0 errors)
  - Prohibited Vocabulary Scan: PASS (0 occurrences)
  - Development Server: Active at `http://localhost:3000`
- **Next steps:** Confirm live registration dispatch via Brevo primary pipeline.
