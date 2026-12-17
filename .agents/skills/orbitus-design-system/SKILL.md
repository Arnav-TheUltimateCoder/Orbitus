---
name: orbitus-design-system
description: Enforces Orbitus's dark-luxury and light-editorial frontend design system, Doppelrand double-bezel cards, Tailwind tokens, and anti-slop rules when building or editing UI in src/.
---

# Orbitus Frontend Design System

## 1. Color Tokens & Surfaces
- **Dark Mode (`dark:`):**
  - Base Void: `#050507` / `#070709` (`bg-orbitus-dark`)
  - Hardware Surface: `#0A0A0E` (`bg-orbitus-card`)
  - Elevated Slab: `#0E0E14` / `#111116` (`bg-orbitus-cardInner`)
- **Light Mode:** `#FAFBFD` canvas with `bg-white/80` surfaces and `border-black/[0.06]`.
- **Brand & Status Accents:**
  - Orbitus Gold: `#D4AF37` (`text-orbitus-gold` in dark, `#946E1E` in light)
  - Verified / Online: `#10B981` (Emerald)
  - Caution / Pending: `#F59E0B` (Warm Amber)
  - Critical / Urgent: `#EF4444` (Rose)

## 2. Doppelrand (Double-Bezel) & Glass Surfaces
- **Outer Chassis:** `rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl`
- **Inner Body:** `rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8`
- **Utility Classes (`globals.css`):** `.glass-panel`, `.glass-panel-elevated`, `.glass-pill`

## 3. Typography & Layout Rules
- **Display Contrast:** Sans display headlines paired with selective `italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold` emphasis.
- **Data & Metrics:** Always use `font-mono` / tabular numerals for currency (`₹`), percentages, clocks, and telemetry.
- **Shared Public Shell:** Public pages (`/privacy`, `/terms`, `/support`) must use `PublicInfoShell` rather than duplicating navbars/footers.

## 4. Anti-Slop Invariants
1. **No `animate-pulse` or `animate-ping`** on status dots or badges—use clean static dots (`h-1.5 w-1.5 rounded-full bg-emerald-500`).
2. **Tactile Feedback:** Interactive buttons/cards use `active:scale-[0.98]` or `active:scale-95` transitions.
3. **Hero Discipline:** Max 2-line headline, max 20-word subtext.
