// D2 Coach personal layer (Phase 3): menu-style carb-cycling diet module.
// See docs/d2-coach-spec.md. Stores only Ahmad's own menu and logs, never
// the source book's text.
//
// Day typing is deliberately NOT a rolling counter: the week's single HIGH
// day is a fixed weekday (DietCycleSettings.highDayOfWeek), the same way
// Workout.dayOfWeek already fixes a program's training days (1 = Monday ..
// 7 = Sunday). "High day must be a training day" (spec 3.2) is satisfied by
// setting that weekday to one Ahmad actually trains, not by the app
// inferring it after the fact.
//
// Day boundaries use the SERVER's local time zone, not UTC and not a
// per-request zone: there is no per-user time zone on this personal,
// self-hosted fork, and the server is assumed to run where Ahmad does. If
// that stops being true, resolveCalendarTimeZone (lib/history-calendar.ts) is
// the existing pattern to follow instead.

import type { DietDayType } from '@/lib/prisma-client';

export const SUPPLEMENTS: { id: 'WHEY' | 'CREATINE' | 'OMEGA3' | 'MULTIVITAMIN' | 'MAGNESIUM'; label: string }[] = [
  { id: 'WHEY', label: 'Whey' },
  { id: 'CREATINE', label: 'Creatine' },
  { id: 'OMEGA3', label: 'Omega 3' },
  { id: 'MULTIVITAMIN', label: 'Multivitamin' },
  { id: 'MAGNESIUM', label: 'Magnesium' },
];

// 1 = Monday .. 7 = Sunday, matching the Workout.dayOfWeek / DAY_KEYS
// convention used elsewhere in the app. JS Date.getDay() is 0 = Sunday.
export function isoWeekdayMondayFirst(date: Date): number {
  return ((date.getDay() + 6) % 7) + 1;
}

export function dayTypeForDate(date: Date, highDayOfWeek: number): DietDayType {
  return isoWeekdayMondayFirst(date) === highDayOfWeek ? 'HIGH' : 'LOW';
}

// Local midnight of the given date - the canonical key for DietLog.date /
// SupplementLog.date, so a day's rows are keyed independent of time-of-day.
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Local midnight Monday of the week containing `date` - the cheat-meal
// "cycle" key (spec 3.3). Using the calendar week instead of a rolling
// day-counter means it never drifts, even if settings change mid-cycle.
export function weekStart(date: Date): Date {
  const day = startOfDay(date);
  const weekday = isoWeekdayMondayFirst(day); // 1 (Mon) .. 7 (Sun)
  day.setDate(day.getDate() - (weekday - 1));
  return day;
}

export function cheatMealAvailable(dayType: DietDayType, alreadyUsedThisWeek: boolean): boolean {
  return dayType === 'HIGH' && !alreadyUsedThisWeek;
}

// A trainingOnly slot (the post-workout shake, spec 3.1) only shows on a day
// a session actually happened; every other slot always shows.
export function shouldShowSlot(trainingOnly: boolean, hasTrainingSessionToday: boolean): boolean {
  return !trainingOnly || hasTrainingSessionToday;
}
