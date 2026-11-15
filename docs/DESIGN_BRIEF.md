# DESIGN_BRIEF.md — Visual Design & Frontend Architecture: Orbitus Platform

## 1. Visual Philosophy & Design Identity

Orbitus rejects the generic, pastel-colored, clunky interface aesthetics of legacy educational software. Instead, it adopts an **agency-grade, dark-luxury aesthetic** inspired by precision hardware instruments, high-end editorial publications, and world-class product interfaces (Linear, Apple).

The interface is engineered to inspire trust, pride, and calm efficiency among teachers, parents, and administrative leadership.

---

## 2. Color System & Design Tokens

### 2.1 Background & Surface Hierarchy
* **Deep Base Void:** `#070709` — Foundation canvas providing deep visual contrast without harsh pure-black clip.
* **Hardware Surface:** `#0A0A0E` — Primary container background for cards, modals, and navigation slabs.
* **Elevated Slab:** `#111116` — Interactive elements, button backgrounds, and active state highlights.
* **Surface Inset:** `#050507` — Embedded data displays, timeline tracks, and code/terminal blocks.

### 2.2 Border Architecture (The Doppelrand Framework)
Every prominent card and display frame utilizes a **double-bezel (Doppelrand)** layered border:
* **Outer Chassis:** `rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]`
* **Inner Body:** `rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]`

### 2.3 Brand Accent & Status Palette
* **Brand Accent:** `#D4AF37` (Orbitus Gold) — Reserved for active badges, focused navigation items, house champion badges, and key metrics.
* **Positive / Verified:** `#10B981` (Emerald) — Used for settled fee invoices, regular attendance (>75%), on-time transit status, and system checkmarks.
* **Pending / Caution:** `#F59E0B` (Warm Amber) — Used for approaching transit stops, pending assignment evaluations, and recess timers.
* **Critical / Urgent:** `#EF4444` (Rose) — Used strictly for clinic sick-bay alerts, unauthorized absences, and fee arrears warnings.

---

## 3. Typography & Hierarchy

| Role | Font Family | Size / Leading | Usage |
|---|---|---|---|
| **Display Hero** | Sans Display + Serif Italic | 5rem – 6.5rem / leading-[0.92] | Landing page headline with selective italic serif contrast. |
| **Section Headings** | Sans SemiBold | 2rem – 3rem / tracking-tight | Major module headings and dashboard section headers. |
| **Card Headings** | Sans Medium | 1.25rem – 1.5rem / tracking-normal | Module titles, exam paper headings, and modal titles. |
| **Body & Prose** | Sans Regular | 0.875rem – 1rem / leading-relaxed | Explanations, notice text, teacher feedback, and clinic notes. |
| **Data & Metrics** | Monospace Tabular | 0.75rem – 2.5rem / font-mono | Fee totals (₹), percentages (%), timetable clocks, and bus speeds. |

---

## 4. Anti-Slop Standards & Interaction Rules

To preserve architectural dignity and eliminate generic AI design artifacts, the following iron rules are strictly enforced:

1. **Zero Cheap Pulsing:**
   Infinite pulsing animation utilities (`animate-pulse`, `animate-ping`) are banned from all status indicators and badges. Status indicators must be rendered as clean, high-precision static emerald dots (`h-1.5 w-1.5 rounded-full bg-emerald-400`).
2. **Hero Discipline:**
   The public landing page hero must obey:
   * Headline: strictly maximum 2 lines.
   * Subtext: strictly maximum 20 words.
   * Maximum 4 total text elements in the hero container.
3. **Interactive Hardware Mockups:**
   Features must be demonstrated through real, interactive visual slabs (live stop timelines, meal trays with macro tallies, generated exam questions, and fee settlement receipts) rather than placeholder icon cards.
4. **Tactile Feedback:**
   All buttons and clickable cards feature subtle spring scale transforms (`active:scale-[0.98]`, `hover:scale-[1.01]`) and magnetic cursor pull where appropriate.
5. **Strict Terminology Discipline:**
   Banned vocabulary defined in project rules must never appear in copy, labels, tooltips, or design specifications.
