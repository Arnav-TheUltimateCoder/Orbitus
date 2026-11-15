# TRD.md — Technical Requirements Document: Orbitus Platform

## 1. System Overview & Architectural Topology

Orbitus is architected as a high-performance, single-stack web application leveraging Next.js 14 App Router and Supabase Managed PostgreSQL. It decouples high-frequency presentation rendering from real-time school events while keeping administrative, educator, and guardian workflows strictly synchronized.

```
                           +--------------------------------+
                           |       Orbitus Web Client       |
                           | (Desktop & Mobile Web Browser) |
                           +---------------+----------------+
                                           |
                                   HTTPS / WSS
                                           |
                                           v
+-----------------------------------------------------------------------------------------+
|                               Next.js 14 Edge & Node Runtime                            |
|                                                                                         |
|  +--------------------+   +-----------------------+   +------------------------------+  |
|  | Server Components  |   | Route Handlers (API)  |   | Authentication & Role Guard  |  |
|  | (SSR & Static Hub) |   | (/api/ai, /api/fees)  |   | (School ID / Passcode Check) |  |
|  +--------------------+   +-----------+-----------+   +------------------------------+  |
+---------------------------------------|-------------------------------------------------+
                                        |
                 +----------------------+----------------------+
                 |                                             |
                 v                                             v
+---------------------------------+           +---------------------------------+
|      Supabase PostgreSQL        |           |        AI Gateway Layer         |
|                                 |           |                                 |
|  - Relational Schema            |           |  - OpenRouter Endpoint          |
|  - Row-Level Security (RLS)     |           |    (Gemini 3.8 Flash / 4 Argon) |
|  - Realtime Change Subscriptions|           |  - Groq LPU Ultra-Low Latency   |
|  - Automated Audit Timestamps   |           |    (Qwen 3.8 27B Reasoning)     |
+---------------------------------+           +---------------------------------+
```

---

## 2. Technology Stack & Dependencies

| Layer | Component | Version / Specification | Rationale |
|---|---|---|---|
| **Framework** | Next.js | `14.2.18` (App Router) | Hybrid static generation, server-side data fetching, and fast routing. |
| **Language** | TypeScript | `^5.6.3` (Strict Mode) | Full compile-time type verification across API contracts and UI props. |
| **Styling & Motion** | Tailwind CSS & Framer Motion | `^3.4.14` / `^13.3.0` | Dark-luxury visual design system, hardware-inspired double-bezel layouts, fluid interactions. |
| **Database & Auth** | Supabase PostgreSQL | `@supabase/ssr ^0.12.7` / `@supabase/supabase-js ^2.116.0` | Managed PostgreSQL with native Row-Level Security (RLS) and real-time event broadcasting. |
| **AI Inference** | OpenRouter & Groq | Custom REST Handlers with Streaming | Access to Google Gemini 3.8 Flash, Gemini 4 Argon, and Groq LPUs for rapid curriculum generation. |
| **Validation** | Zod | `^3.23` / `^4.6.5` | Strict schema validation for incoming API payloads and data inputs. |
| **QR & Assets** | qrcode.react / Lucide | `^4.1.0` / `^0.454.0` | Dynamic Bharat UPI payment QR generation and uniform icon system. |

---

## 3. Identity, Authentication & Session Architecture

### 3.1 School ID & Passcode Authentication Flow
1. **Identifier Verification:** Users provide their unique School Identifier (Student Admission Number e.g. `SCH-2026-1042`, Teacher Employee ID e.g. `EMP-8812`, or Guardian Contact ID) along with a private alphanumeric passcode.
2. **Server-Side Validation:** The credential verification route securely validates the identifier against the `school_members` credential repository. Passcodes are hashed with salted bcrypt/Argon2.
3. **Session Cookie Dispatch:** On successful authentication, an encrypted, HTTP-only, SameSite=Lax session token is issued containing the member reference and verified role claim (`student`, `teacher`, `parent`, `admin`).
4. **Middleware Enforcement:** The Edge middleware (`src/middleware.ts`) intercepts protected routes, validates the session token, and prevents unauthorized cross-role route traversal.

### 3.2 Role Hierarchy & Access Matrix
* **`admin`**: Global read/write access across all school entities, financial ledgers, staff assignments, and configuration settings.
* **`teacher`**: Read/write access to assigned classes, attendance registries, student academic marks, exam generator, and substitute coverage.
* **`student`**: Read-only access to own timetable, grades, house score; write access to own canteen pre-orders and study notes.
* **`parent`**: Read-only access to linked ward profiles, transit tracking, and attendance logs; write access to digital consent signatures and fee settlement intents.

### 3.3 OAuth Single Sign-On Architecture (Google & Microsoft Azure)
1. **Providers:**
   * **Google:** Targeted at Google Workspace for Education accounts and standard Google profiles (`signInWithOAuth({ provider: 'google' })`).
   * **Microsoft Azure AD:** Targeted at Microsoft 365 Education institutional tenants (`signInWithOAuth({ provider: 'azure' })`).
2. **Callback Handling:** Managed via Next.js Edge route `/auth/callback`. On verification code receipt, `supabase.auth.exchangeCodeForSession` validates the payload, extracts user metadata, issues session cookies, and routes to `/dashboard`.
3. **Institutional Mapping:** For schools with federated domains (e.g. `@school.edu`), role claims are automatically parsed from user metadata or directory records.

---

## 4. API & Integration Contracts

### 4.1 AI Chat & Exam Generation Endpoint (`POST /api/ai/chat`)
* **Headers:** `Content-Type: application/json`, Cookie containing valid session.
* **Payload Structure:**
  ```json
  {
    "messages": [{ "role": "user", "content": "Generate Class 10 Physics Mid-Term Exam Paper" }],
    "provider": "openrouter",
    "model": "google/gemini-3.8-flash",
    "mode": "quiz",
    "subject": "Physics",
    "curriculum": "CBSE",
    "deepThink": true
  }
  ```
* **Execution Logic:**
  1. Resolves system prompt with curriculum formatting rules (Section A MCQs, Section B Short Answer, Section C Derivations, marking rubric).
  2. Dispatches request to OpenRouter API (or fallback to Groq LPUs).
  3. Extracts step-by-step reasoning tokens (`<think>...</think>`) and returns structured JSON response with curriculum validation seal.

### 4.2 Live Bus Location Streaming Endpoint (`POST /api/transport/stream`)
* **Headers:** `Content-Type: application/json`, authenticated Driver session.
* **Payload Structure:**
  ```json
  {
    "routeId": "route-14-north",
    "vehicleNumber": "KA-01-MJ-8821",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "speedKmh": 34.5,
    "currentStopIndex": 2,
    "timestamp": "2026-11-05T08:15:30Z"
  }
  ```
* **Processing:** Ingests live coordinates, computes proximity to upcoming stops, and broadcasts updates via Supabase Realtime channel `route-14-live` to connected parent map clients.

### 4.3 Zero-Fee UPI Payment Intent (`POST /api/payments/upi-intent`)
* **Payload:** `{ "studentId": "...", "feeTypeId": "...", "amount": 45000 }`
* **Output:** Dynamic UPI Intent String (`upi://pay?pa=school@bank&pn=OrbitusSchool&am=45000.00&tr=REC-2026-9942&cu=INR`) and SVG QR code rendered instantly for direct parent scanning.

---

## 5. Security, Invariant & Compliance Governance

1. **Zero Forbidden Terms Policy:**
   Code, comments, metadata, and user interfaces must strictly exclude the banned vocabulary set established in project rules.
2. **Row-Level Security (RLS) Mandate:**
   Every database table must have RLS explicitly enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`). No table may allow unrestricted public read/write access.
3. **Secret Isolation:**
   All API keys (`OPENROUTER_API_KEY`, `GROQ_API_KEY`, Supabase Service Role keys) are loaded through server-side environment variables and are never transmitted to client JavaScript bundles.
4. **Resilient Local Verification:**
   All builds must pass `npx tsc --noEmit` and `npm run build` with zero type errors before release.
