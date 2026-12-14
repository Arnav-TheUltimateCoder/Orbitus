# Orbitus Mobile — Pixel-Matched Obsidian Login & Supabase OAuth Flow

This plan aligns the Orbitus Mobile Android login experience pixel-for-pixel with your dark obsidian School Portal card, wires native Google and Microsoft Supabase OAuth via a custom Android deep link, and adds a dev-mode-gated Sandbox Demo grid backed by live Pilot School authentication.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following decisions from our alignment step govern the implementation. Confirm or request revisions before code changes begin.

- **Confirmed Decision 1 — Supabase OAuth Redirect Scheme**: Google (`google`) and Microsoft (`azure`) OAuth flows will launch in the system browser / Custom Tab and return to the app via the custom Android deep link `orbitus://auth-callback` (make sure `orbitus://auth-callback` is added to your Supabase project's **Authentication → URL Configuration → Redirect URLs** allowlist).
- **Confirmed Decision 2 — Sandbox Demo Visibility & Credential Handling**: The **EXPLORE SANDBOX DEMO** 2×2 grid (`Admin`, `Teacher`, `Parent`, `Student`) will stay **hidden by default** and appear only when `VITE_DEV_MODE=true` is configured. To avoid hardcoding credentials in the APK, the Pilot School demo password will be read from `VITE_PILOT_DEMO_PASSWORD` via the AI Studio Secrets panel (`BuildConfig`), while the four live Pilot emails (`admin@pilot.orbitus.study`, `teacher@pilot.orbitus.study`, `parent@pilot.orbitus.study`, `student@pilot.orbitus.study`) auto-fill and trigger real password sign-in.
- **Confirmed Decision 3 — School Registration Link**: Tapping **Need to register your school? ↗** will open `https://orbitus.study/register` in the device's default browser.

---

## 1. Overview & Core Concept

- **What It Does**: Replaces the current hero-header login layout with a single, vertically centered obsidian authentication card matching your attached screenshot, adding real Google and Microsoft OAuth buttons, refined credential inputs with warm gold focus accents, a compact Email OTP switch, a dev-mode Sandbox Demo quick-launch grid, and a direct school registration link.
- **Target Audience / Persona**: School administrators, teachers, receptionists, accountants, drivers, parents, and students signing into their tenant-isolated Orbitus campus portal on Android, plus internal testers switching rapidly between Pilot School roles when dev mode is active.
- **Key Value**: Delivers exact brand parity with the Orbitus web portal while supporting one-tap social SSO, passwordless Email OTP, and rapid multi-role pilot testing—without shipping demo buttons or hardcoded passwords in production builds.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Social SSO (Google / Microsoft)**: User taps `Google` or `Microsoft` → app generates a cryptographically random PKCE verifier + S256 challenge and opens `{SUPABASE_URL}/auth/v1/authorize?provider={google|azure}&redirect_to=orbitus://auth-callback&code_challenge=...&code_challenge_method=s256` → after provider sign-in, Android routes `orbitus://auth-callback` back to the app → app exchanges the authorization code (or parses callback tokens if implicit flow is returned) with Supabase GoTrue → hydrates tenant role and school info via `GET /api/auth/me` → enters the matching role dashboard.
2. **School Email & Password**: User enters `School Official Email` and `Password` (each highlighting with a warm `#EAB308` focus border) and taps solid white **SIGN IN TO SCHOOL ↗** → authenticates via Supabase GoTrue password grant → hydrates `/api/auth/me` and stores the session encrypted in Android Keystore.
3. **Optional Email OTP Mode**: A clean, understated inline link below the credential form switches into Email OTP mode (`POST /api/auth/send-otp` → 6-digit verification → `POST /api/auth/verify-otp`) while keeping the exact same obsidian card aesthetic and solid white CTA.
4. **Explore Sandbox Demo (Dev Mode Only)**: When `VITE_DEV_MODE=true`, the 2×2 pill grid renders below a subtle divider. Tapping `Admin`, `Teacher`, `Parent`, or `Student` auto-fills the corresponding `pilot.orbitus.study` email and signs into the live Pilot School account via the standard Supabase password flow (or surfaces a clear inline prompt if `VITE_PILOT_DEMO_PASSWORD` has not been set in AI Studio Secrets).
5. **School Registration**: Tapping **Need to register your school? ↗** at the bottom of the card validates the URL and opens `https://orbitus.study/register` externally.

### Visual Identity & Theme

- **Aesthetic Direction**: Architectural Luxury Dark Obsidian — minimal, crisp, high-contrast, zero clutter above the card.
- **Color Palette & Mood**:
  - Canvas background: `#09090B` with subtle 1px architectural grid lines (`#141418`).
  - Double-bordered card frame: outer container `#0B0B0E` with `#1F1F23` hairline border wrapping inner elevated card `#0E0E10` with `#27272A` border.
  - Interactive surfaces (OAuth buttons, inputs, sandbox pills): `#141417` fill with `#27272A` resting border; inputs glow with `#EAB308` warm gold border when focused.
  - Primary CTA: solid pure `#FFFFFF` pill with `#09090B` bold tracked label and `↗` icon.
  - Accent iconography: full-color crisp vector Google "G" and 4-tile Microsoft marks on OAuth buttons; warm `#EAB308` outline icons on the four Sandbox Demo pills.
- **Typography & Hierarchy**:
  - `O R B I T U S` in bold tracked `Plus Jakarta Sans` (`16sp`, wide letter spacing) over muted uppercase `SCHOOL PORTAL`.
  - Micro-section labels (`OR WITH CREDENTIALS`, `EXPLORE SANDBOX DEMO`) in crisp uppercase muted zinc (`#71717A`) with tight tracking.
  - Primary CTA label in bold uppercase tracked text (`SIGN IN TO SCHOOL`).
- **Component Styling & Layout**:
  - Vertically centered single-card viewport inside a scrollable safe-area container (`statusBarsPadding`, `imePadding`, `navigationBarsPadding`) so native Android system bars and keyboard insets render cleanly with no fake chrome.
  - No extra "Welcome Back" hero header above the card—100% faithful to the attached reference screenshot.
  - Minimum 48dp touch targets on every button, input, toggle, and footer link.
- **Interactive Feedback & Motion**:
  - Instant warm-gold border transition on focused input fields, smooth `AnimatedVisibility` transitions for OTP input expansion and inline error banners, and crisp loading spinner states inside the solid white CTA button while signing in or exchanging an OAuth callback.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Custom PKCE Deep-Link Flow for Native Android OAuth**
  - *Chosen Approach*: Launch Supabase's `/auth/v1/authorize` endpoint with PKCE (`S256`) and `redirect_to=orbitus://auth-callback`, capture the returning intent via `singleTask` launch mode, and complete token exchange via `POST /auth/v1/token?grant_type=pkce` (with graceful fallback to fragment tokens if Supabase is configured for implicit flow).
  - *Why*: Works reliably across both Google and Microsoft (`azure`) providers using our existing lightweight OkHttp + Supabase GoTrue integration without adding heavy third-party OAuth SDK dependencies, and guarantees tokens never pass through unsecured WebViews.
  - *Alternatives Considered*: Embedded WebView login (rejected because Google blocks OAuth in embedded WebViews and it degrades trust/security).

- **Decision 2 — Strict Secret-Backed Sandbox Demo Gating**
  - *Chosen Approach*: Hide the entire `EXPLORE SANDBOX DEMO` section unless `VITE_DEV_MODE=true`, and read `VITE_PILOT_DEMO_PASSWORD` from `BuildConfig` (configured via AI Studio Secrets) rather than embedding any plaintext password literal in Kotlin source code.
  - *Why*: Keeps production builds clean and prevents hardcoded credentials from ever being extracted from a decompiled APK while still giving one-tap multi-role pilot logins during development.
  - *Alternatives Considered*: Hardcoding the demo password in Kotlin source (rejected for APK security hygiene).

- **Decision 3 — Retaining Email OTP as an Unobtrusive Inline Toggle**
  - *Chosen Approach*: Keep the primary card visually identical to the screenshot (Email + Password + solid white CTA) and place a subtle text link (`Prefer passwordless Email OTP?`) that smoothly toggles to the OTP send/verify fields inside the same card.
  - *Why*: Preserves pixel-for-pixel visual fidelity with the screenshot on initial render without losing the existing Email OTP capability.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌──────────────────────────────────────────────────────────────────────┐
│                      Android OS & Deep Link Layer                    │
│  MainActivity (launchMode="singleTask")                              │
│   └─ Intent Filter: orbitus://auth-callback                          │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ forwards callback URI (code / tokens)
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         Presentation Layer                           │
│  OrbitusAppRoot ──► Obsidian Login Screen (Centered Double-Border)   │
│                     ├─ Brand Header (Official Logo + O R B I T U S)  │
│                     ├─ OAuth Row (Google & Microsoft Full-Color)     │
│                     ├─ Credential Form (Email, Password, Gold Focus) │
│                     ├─ Compact Email OTP Mode Switch                 │
│                     ├─ Solid White Pill CTA (SIGN IN TO SCHOOL ↗)    │
│                     ├─ Explore Sandbox Demo 2×2 (if VITE_DEV_MODE)   │
│                     └─ Registration Footer (orbitus.study/register)  │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ state & actions
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      ViewModel & Auth Repository                     │
│  OrbitusViewModel ──► OrbitusRepository ──► OrbitusApiClient         │
│   ├─ startOAuthSignIn(provider)  ──► PKCE verifier + Browser Intent  │
│   ├─ handleOAuthCallback(uri)    ──► /auth/v1/token?grant_type=pkce  │
│   ├─ signInWithPassword(...)     ──► /auth/v1/token?grant_type=pwd   │
│   ├─ signInWithSandboxRole(role) ──► BuildConfig demo password       │
│   ├─ sendEmailOtp / verifyOtp    ──► /api/auth/{send,verify}-otp     │
│   └─ Hydrate & Persist           ──► GET /api/auth/me + Keystore     │
└──────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Auth State**: Tracks `authLoading`, `activeOAuthProvider` (for crisp feedback during callback exchange), `otpSentToEmail`, `authError`, and an ephemeral in-memory PKCE `codeVerifier` cleared immediately after exchange.
- **Configuration Flags (`BuildConfig`)**: Reads `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL`, `VITE_DEV_MODE` (boolean toggle for showing Sandbox Demo), and `VITE_PILOT_DEMO_PASSWORD` (secret-backed password for the four Pilot School demo accounts).
- **Session Persistence**: Successful OAuth, Password, OTP, or Sandbox logins all converge on the same `GET /api/auth/me` multi-tenant hydration step and persist encrypted tokens in Android Keystore + DataStore.

### Interactive Component & State Mapping

- **Google / Microsoft Pill Buttons**: Verify Supabase configuration, generate a fresh PKCE verifier/challenge, store the verifier in ViewModel memory, and launch the system browser to Supabase GoTrue `/auth/v1/authorize`. On return via `orbitus://auth-callback`, the Activity passes the URI to `OrbitusViewModel.handleOAuthCallback(uri)`, which exchanges the code and navigates straight into the authenticated role shell.
- **Email & Password Inputs**: Track active focus with `#EAB308` borders, support password visibility toggle, clear inline errors on edit, and submit on IME Done or CTA click.
- **Email OTP Link**: Switches the credential section between Password mode and two-step OTP send/verify mode without leaving the card.
- **Sandbox Demo 2×2 Pills (Dev Mode Only)**: Auto-fill the selected role's `@pilot.orbitus.study` address into the email input and immediately trigger `signInWithPassword` using the configured secret password, showing a clear inline notice if the secret has not been set yet.
- **Registration Footer**: Validates `https://orbitus.study/register` via the safe external URL guard before invoking an `ACTION_VIEW` browser intent.

### Verified Security Safeguards

- **No Hardcoded Credentials**: Supabase keys and the Pilot School demo password stay out of source code and are read exclusively from `BuildConfig` via AI Studio Secrets, with Sandbox Demo hidden whenever `VITE_DEV_MODE` is not `true`.
- **PKCE OAuth & Strict Callback Validation**: Social logins use `S256` PKCE in the system browser (never an embedded WebView), verify the incoming `orbitus://auth-callback` scheme/host, clear the one-time verifier immediately after use, and never log tokens or callback URLs.
- **Validated External Links & Encrypted Sessions**: Outbound browser intents enforce `https://` allowlist checks, and hydrated auth tokens remain encrypted at rest with Android Keystore AES-GCM.
