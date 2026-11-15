# PRD.md — Product Requirements Document: Orbitus Platform

## 1. Executive Summary & Vision
**Orbitus** is an all-in-one school management and daily academic lifecycle web application engineered for modern K-12 institutions. By replacing disparate legacy software, fragmented paper slips, and third-party fee aggregators with a single unified platform, Orbitus simplifies the school day for students, teachers, parents, and administrative leadership.

The platform is designed around three foundational pillars:
1. **Zero Friction & High Trust:** Direct zero-surcharge UPI payments with instant reconciliation, sub-second bus GPS tracking, and single-pass school ID credential sign-ins.
2. **Integrated Daily Rhythm:** Academic periods, meal orders, clinic logs, substitute matching, and extracurricular house standings operate within a shared, synchronized context.
3. **Curriculum-Adaptive Intelligence:** Built-in AI tools (OrbAI) tailored to student conceptual learning (Socratic method), educator test generation (aligned to school curriculum configurations), and administrative summaries.

---

## 2. Target Personas & User Roles

### 2.1 Student
* **Needs:** View daily lecture timetable, access study studio with Socratic AI guidance, pre-order canteen meals within daily spending allowances, track assignments, and view house point standings.
* **Access Method:** School Admission / Roll Number + Student Passcode, or Institutional Single Sign-On (Google / Microsoft).

### 2.2 Teacher / Faculty
* **Needs:** 1-tap period attendance logging, curriculum-aligned exam paper generation with marking keys, syllabus completion tracking, and instant morning substitute requests.
* **Access Method:** Employee ID + Teacher Passcode, or Google Workspace for Education / Microsoft 365 Education SSO.

### 2.3 Parent / Guardian
* **Needs:** Live bus route and arrival ETA monitoring, zero-surcharge tuition fee payments with instant verified digital receipts, digital field trip consent approvals, and canteen wallet top-ups with allergen restrictions.
* **Access Method:** Registered Guardian Mobile / Ward Admission ID + Parent Passcode, or Google / Microsoft account.

### 2.4 School Administrator / Principal
* **Needs:** Holistic school daily health dashboard (attendance percentages, bus fleet status, clinic occupancy), fee ledger reconciliation, substitute teacher assignment, guest gate pass management, and house cup leaderboards.
* **Access Method:** Admin ID + Master Passcode, or Institutional Single Sign-On (Google Workspace / Microsoft 365).

---

## 3. Core Functional Modules

### 3.1 Live Bus Fleet GPS Tracking
* **Driver Transit Stream:** Bus drivers tap "Start Route" on their mobile web browser to stream live GPS coordinates every 3–5 seconds.
* **Parent Transit HUD:** Displays real-time bus speed, current street location, active stop, and arrival ETA.
* **Proximity Alerts:** Parents receive proximity indicators when the bus enters a 500-meter radius of their designated pickup stop.

### 3.2 Tuition & Canteen Fee Payments
* **Direct UPI Settlement:** Generates dynamic Bharat UPI QR codes and VPA intents settling directly into the school's bank account with zero payment gateway deduction (0.0% transaction fee).
* **Automated Ledger:** Instant reconciliation updating student fee balances the moment payment is verified.
* **CBSE/State Compliant Digital Receipts:** Instant downloadable PDF receipts featuring school seal, unique transaction reference, and verification QR code.
* **Smart Canteen Wallet:** Parents allocate daily spending caps (e.g., ₹150/day) and set allergen restrictions (Nut-Free, Gluten-Free, Dairy-Free); students pick up meals via express digital tokens.

### 3.3 OrbAI Studio & Exam Maker
* **Student Socratic Tutor:** Multi-modal study companion that guides students step-by-step through STEM derivations, essay thesis formulation, and concept mastery without dumping direct answers.
* **Teacher AI Exam Maker:** Generates complete periodic assessments and final examination papers formatted with Section A (MCQs), Section B (Short Answer), Section C (Long Derivations), and comprehensive marking schemes.
* **Curriculum Adaptability:** Dynamic prompt conditioning supporting CBSE, ICSE/CISCE, Cambridge (IGCSE), International Baccalaureate (IB), and State Board guidelines as configured in school settings.
* **Administrative Summaries:** Instant analysis of attendance trends, teacher absence impacts, and school clinic visit spikes.

### 3.4 Daily School Operations & Logistics
* **School Day Rhythm Ribbon:** Live period banner displaying current period, subject, remaining minutes, and next bell transition.
* **Infirmary & Clinic Log:** Tracks sick bay bed occupancy, student vital checks, medication dispensed, and triggers automated parent alerts.
* **Substitute Teacher Matcher:** Matches absent teacher slots with available on-duty faculty based on free periods and subject expertise.
* **Digital Permission Slips:** 1-tap digital consent signatures for field trips and workshops with integrated zero-fee payment links.
* **School House Cup Leaderboard:** Live merit points, sports day standings, and academic badges for school houses (Phoenix, Pegasus, Orion, Centaur).
* **Visitor & Guest Passes:** Front gate visitor pre-registration, host staff approval, and digital gate pass check-out.
* **Lost & Found Registry:** Photo-based catalog of lost items with claim tickets and verification logs.

---

## 4. Non-Functional Requirements

### 4.1 Performance & Responsiveness
* **Page Load Speed:** First Contentful Paint (FCP) < 1.2s; Time to Interactive (TTI) < 2.0s across desktop and mobile devices.
* **GPS Signal Latency:** Transit updates reflected on parent maps within 2 seconds of driver transmission.
* **Receipt Generation:** Verified fee receipts and exam PDFs compiled client-side in < 1.5 seconds.

### 4.2 Security, Privacy & Integrity
* **Role-Based Row-Level Security (RLS):** Strict database policies ensuring students/parents only read their own records, and teachers only update their assigned classes.
* **Zero Credential Exposure:** Client applications use public Supabase access with RLS; administrative keys remain strictly server-side.
* **Child Data Protection:** No student personally identifiable information (PII) is shared with third-party tracking scripts or unapproved external endpoints.

### 4.3 Design Standards & Visual Invariants
* **Dark-Luxury Visual Identity:** Built on a deep void background (`#070709` / `#0A0A0E`), high-contrast subtle borders (`border-white/[0.08]`), singular `#D4AF37` Orbitus Gold accents, and clean status indicators.
* **Anti-Slop & Editorial Clarity:** Strict avoidance of generic templates, cheap badges, and infinite pulsing animations. Clean, legible typography and tactile micro-interactions.
* **Strict Terminology Invariant:** Complete prohibition of forbidden terms across all interfaces, code, documentation, and metadata.

---

## 5. Success Metrics
1. **Fee Collection Efficiency:** 100% of collected tuition settled directly to school bank accounts with 0% gateway commission deductions.
2. **Transit Communication:** Over 90% reduction in morning telephone inquiries to school reception regarding bus arrival times.
3. **Teacher Time Savings:** Reduction in exam paper drafting and marking rubric preparation time from hours to under 3 minutes per assessment.
4. **Platform Uptime:** 99.9% uptime during active school hours (07:00 AM – 06:00 PM IST).
