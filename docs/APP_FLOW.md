# APP_FLOW.md — Application & User Flows: Orbitus Platform

## 1. Authentication & Role Gateway Flow

```
[User Visits Orbitus]
        |
        +-----------------------------------------------+
        |                                               |
        v                                               v
[Signs In with Google / Microsoft SSO]       [Enters School ID & Passcode]
        |                                               |
        v                                               v
[Redirects to OAuth Provider Consent]        [Server Authenticates Credential]
        |                                               |
        v                                               v
[/auth/callback Exchanges Code for Session]             |
        |                                               |
        +-----------------------+-----------------------+
                                |
                                v
                   [Issues Secure Session Cookie]
                                |
        +-----------------------+-----------------------+
        |                       |                       |
        v                       v                       v
[Role: Student]         [Role: Teacher]         [Role: Parent / Admin]
/dashboard (Study)      /dashboard (Exams)      /dashboard (Health & Fees)
```

---

## 2. Live Bus Transit Flow

```
[Driver Mobile Web Browser]
        |
        | 1. Driver taps "Start Route 14"
        | 2. Browser geolocation queries coordinates every 3 seconds
        v
[POST /api/transport/stream]
        |
        | Server validates driver session & checks vehicle route
        v
[Supabase Realtime Channel: route-14-live]
        |
        +-----------------------------------+
        |                                   |
        v                                   v
[Parent Map HUD (/safety)]          [Proximity Calculation Engine]
Displays live bus pin,              Calculates distance to ward stop;
current speed (km/h), and           If distance < 500m:
route stop timeline.                Triggers "Approaching Stop" visual badge.
```

---

## 3. Tuition Fee Settlement & Receipt Flow

```
[Parent Opens Fee Portal (/fees)]
        |
        v
[Views Pending Tuition & Laboratory Invoices]
        |
        | Selects Invoice (e.g. ₹49,500.00)
        v
[Generates Direct UPI Dynamic QR Code]
- Zero payment gateway commission (0.0% deduction)
- VPA: school@bank (Direct institutional settlement)
- Transaction Reference: REC-2026-9942
        |
        | Parent scans with GPay / PhonePe / BHIM
        v
[Instant Bank Settlement Callback]
        |
        +---> Updates student fee ledger to "Settled"
        +---> Compiles official digital receipt with school seal & QR
        +---> Makes downloadable PDF immediately available in portal
```

---

## 4. Smart Canteen & Meal Allowance Flow

```
[Student or Parent Opens Canteen (/canteen)]
        |
        v
[Applies Dietary & Allergen Filters] (Gluten-Free, Nut-Free, High Protein)
        |
        v
[Selects Menu Items for Lunch / Recess]
        |
        v
[Wallet Budget Verification Engine]
        |
        +---> If Tray Total <= Daily Allowance Cap (e.g. ₹150):
        |         - Deducts amount from student prepaid wallet
        |         - Generates Express Pickup Digital Token (e.g. #T-402)
        |         - Sends order to Canteen Kitchen Queue
        |
        +---> If Tray Total > Daily Allowance Cap:
                  - Blocks submission with visual warning
                  - Prompts student to adjust items or request parent top-up
```

---

## 5. AI Exam Maker & Academic Workflow

```
[Teacher Opens AI Exam Maker (/exam-maker)]
        |
        v
[Configures Assessment Parameters]
- Grade & Subject: Class 10 Physics
- Curriculum Standard: Configured School Standard (e.g. CBSE / ICSE)
- Assessment Type: Mid-Term Periodic Assessment
- Total Marks: 40 Marks (90 Minutes)
- Variant Sets: Set A & Set B
        |
        v
[OrbAI Engine Generates Structured Assessment]
        |
        +---> Section A: 5 Multiple Choice Questions (1 Mark each)
        +---> Section B: 5 Short Conceptual Questions (3 Marks each)
        +---> Section C: 4 Analytical Proofs & Derivations (5 Marks each)
        +---> Complete Answer Key & Marking Evaluation Rubric
        |
        v
[Teacher Previews, Modifies, or Exports Print-Ready Document]
```

---

## 6. Daily School Operations & Extracurricular Flows

### 6.1 Substitute Teacher Cover Flow
1. Teacher submits absence notice for morning periods.
2. Substitute matching engine queries faculty timetable for teachers with free periods matching the department.
3. Department head or Admin taps 1-button to reassign the lecture.
4. Assigned substitute receives immediate notification in their dashboard rhythm ribbon.

### 6.2 Health & Infirmary Flow
1. Sick or injured student visits school clinic.
2. School nurse checks student in, assigns a clinic bed, and logs symptoms and temperature.
3. Prescribed treatment and rest duration recorded in clinic ledger.
4. Guardian receives notification on their portal with nurse notes.

### 6.3 School House Cup Flow
1. Teacher or coach awards student merit points (+10 to +50 pts) for academic excellence, debate wins, or sports achievements.
2. Points credit instantly to student's assigned house (Phoenix, Pegasus, Orion, or Centaur).
3. The platform-wide House Cup leaderboard ribbon updates point tallies and rankings in real time.
