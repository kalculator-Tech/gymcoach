// D2 Coach personal layer (Phase 2): week-structure templates.
//
// These describe layout only (day names and, where the split has one, a
// fixed weekday) - no prescribed exercises. Picking one creates a Program
// with empty Workouts; Ahmad adds exercises and sets afterward through the
// normal program editor. Derived from the layout of Ahmad's own prior
// programs, used as a reference for structure only - never copied values.

export interface D2SplitDay {
  name: string;
  // 1 (Monday) - 7 (Sunday), matching Workout.dayOfWeek elsewhere in the
  // app. Null means no fixed weekday: the split rotates independently of
  // the calendar week, and Ahmad picks the next day's workout manually from
  // the existing "start session" list.
  dayOfWeek: number | null;
}

export interface D2SplitTemplate {
  slug: string;
  name: string;
  summary: string;
  days: D2SplitDay[];
}

const SPLIT_A: D2SplitTemplate = {
  slug: 'd2-split-a-weekday',
  name: 'Split A (7-day weekday rotation)',
  summary:
    'Legs, Chest + Triceps, off, Back + Biceps, Shoulders + Triceps + Abs, Chest, off.',
  days: [
    { name: 'Legs', dayOfWeek: 1 },
    { name: 'Chest + Triceps', dayOfWeek: 2 },
    { name: 'Back + Biceps', dayOfWeek: 4 },
    { name: 'Shoulders + Triceps + Abs', dayOfWeek: 5 },
    { name: 'Chest', dayOfWeek: 6 },
  ],
};

const SPLIT_B: D2SplitTemplate = {
  slug: 'd2-split-b-ppl-rotating',
  name: 'Split B (Push/Pull/Legs, 3-on-1-off)',
  summary:
    'Push, Pull, Legs, then a rest day - repeats on its own cycle, not pinned to a weekday.',
  days: [
    { name: 'Push', dayOfWeek: null },
    { name: 'Pull', dayOfWeek: null },
    { name: 'Legs', dayOfWeek: null },
  ],
};

export const d2SplitTemplates: D2SplitTemplate[] = [SPLIT_A, SPLIT_B];

export function getD2SplitTemplateBySlug(slug: string): D2SplitTemplate | undefined {
  return d2SplitTemplates.find((t) => t.slug === slug);
}
