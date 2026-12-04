# D2 Coach — personal layer spec (fork of GymCoach)

Personal, private build on top of `kalculator-Tech/gymcoach`. **Do not publish.**

Saved here so a session can re-read it instead of relying on chat history.
Sections get filled in as they're pasted/confirmed; anything marked
"(not yet pasted)" is a placeholder, not an assumption to build from.

## Out of scope
- Oracle Cloud hosting
- External phone access
- Sharing / multi-user features

## Security / IP constraint
The training method is based on a paid program (the Arabic bodybuilding book
"دمرها" / "Dammarha" by Captain Eng. Mahmoud Al-Durra). The app stores rules
and Ahmad's own data, **never the book's text**. Never reproduce the book's
text verbatim anywhere in code, seed data, commits, or output — only
independently-derived, paraphrased functional rules.

## Build order
Phase 0 (housekeeping) → **Phase 1 (D2 training logic, most important)** →
**Phase 3 (diet menu)** → Phase 2 (week templates) → Phase 4 (check-ins) →
Phase 5 (Claude coach, deferred until an `ANTHROPIC_API_KEY` is added).

**After each phase: run the app, test on a phone browser, commit, push to the fork.**

## Phase 0 — Housekeeping (done)
- `.gitattributes` so shell scripts keep LF line endings.
- Read the GymCoach codebase first; reuse its existing exercise, workout,
  body-metrics and photo features. Extend, don't rebuild.

## Phase 1 — D2 training logic (done)
Exercise tagging (`d2` vs `safe`), a set-flow (warm-up → heavy set → top set
→ optional drop set), a numeric progression rule keyed on top-set rep count
(>10 reps → add weight one gym increment; 6–10 → hold weight, beat reps;
<6 → drop back), a "pain" button for in-session substitutions (half-weight
drop set + a suggested swap), and a non-blocking D2-day warning (deferred —
needs the Phase 3 day-type signal).

Implemented in `lib/d2.ts`, wired into `components/session/exercise-card.tsx`,
`components/session/set-input.tsx` and `components/session/editable-sets-table.tsx`,
and tagged via `components/exercises/exercise-form-dialog.tsx`.

## Phase 3 — Diet module (menu style)

### 3.1 Meal slots with options
- A plan has meal slots (e.g. Breakfast, Snack, Lunch, Post-workout shake,
  Dinner, Late meal), each with a time.
- Each slot has 1–2 options with foods and grams.
- Logging = tap the slot, tap the option eaten, done. "Ate something else"
  opens a free-text or photo log.
- Post-workout shake shows only on training days.

### 3.2 Carb cycling
- Two day types: low and high, each with its own menu.
- Cycle setting, default 6 low + 1 high. High day must be a training day.
- Home screen shows today's type and menu.

### 3.3 Cheat meal
- One cheat meal per cycle, on the high day, replaces one meal.
- Target shown: about 850–900 kcal, one meal, not a whole day.
- App records it and shows "used" for the cycle.

### 3.4 Portions
Portions are not copied from the old plans. Ahmad enters current weight,
height and goal; Claude proposes new portions; Ahmad approves before
they're saved.

### 3.5 Supplements
Simple daily checklist: whey, creatine, omega 3, multivitamin, magnesium.
No yohimbine or similar stimulants in defaults.

## Phase 2 — Week structure (templates)

Ahmad's two old programs are references for layout only. Use them as
templates, not fixed numbers:

- Split template A: Legs / Chest+Triceps / Off / Back+Biceps /
  Shoulders+Triceps+Abs / Chest / Off.
- Split template B: Push / Pull / Legs, 3 days on, 1 off, repeat.
- Abs block 4 times a week.
- Cardio rule field (e.g. "20 min stairs, 5×/week, not on leg day").

Ahmad picks a template, then edits exercises and sets freely.

## Phase 4 — Check-ins and photos

- Weekly: weight, waist, optional photo.
- Week 6 check-in: front / side / back photos in the same light and pose,
  plus notes (how clothes fit, energy, strength).
- Side-by-side compare of any two dates (GymCoach already has this; reuse).
- Photos stay on Ahmad's own server.

## Phase 5 — Claude as coach

Uses the existing GymCoach AI hook with `ANTHROPIC_API_KEY` in `.env`
(added later; everything else must work without it).

Coach jobs:
1. After each session: short note. Which top sets went up, which stalled,
   any pain flags.
2. Weekly debrief: training progress, diet adherence (low/high days,
   cheat meal), cardio done.
3. Week 6 review: compare photos and numbers, suggest changes to portions
   or exercises.
4. Chat: answers questions using Ahmad's data.

Coach tone: direct, short, like a coach texting. Plain words.
Cost guard: one debrief per week by default, photos only at check-ins.
