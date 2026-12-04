// D2 ("Dammarha") training-method logic - a personal layer on top of
// upstream GymCoach, not part of the open-source project.
//
// D2 is a set-flow and progression style applied per exercise, keyed off the
// Exercise.d2Tag the user sets in the UI: D2 (a big, stable lift that can
// safely take more weight) or SAFE (one that should only earn more reps or a
// drop set, never forced extra load). Untagged (null) exercises are left
// alone - these functions are only called once an exercise is tagged.
//
// Kept separate from lib/progression.ts on purpose: that module's double
// progression is keyed off a program's targetRepsMax and is readiness-aware.
// D2's rule uses its own fixed rep thresholds on the top set, regardless of
// any programmed rep range, so it is a distinct, additive system rather than
// a change to the existing one.

import type { D2Tag, Exercise, MuscleGroup } from '@/lib/prisma-client';
import { constrainGymWeight, type GymLoadConstraints } from '@/lib/gym-loads';
import { weightIncrement } from '@/lib/progression';
import { roundWeight } from '@/lib/units';

// ------------------------------------------------------------
// 1.4 - top-set progression rule
// ------------------------------------------------------------
// Fixed rep-count boundaries on the D2 top set (spec 1.4), independent of any
// programmed rep range: >10 adds weight, 6-10 holds and beats reps, <6 means
// the weight was too heavy and drops back a step.
const D2_REPS_TOO_HEAVY_BELOW = 6;
const D2_REPS_HOLD_MAX = 10;

export type D2Advice =
  | { action: 'no-history' }
  | { action: 'increase-weight'; weight: number; delta: number }
  | { action: 'hold-beat-reps'; weight: number }
  | { action: 'drop-back'; weight: number; delta: number };

// Last top set to show on screen before the next one, and to base the advice
// on (spec: "must show last session's top set on screen before the user
// starts the set").
export interface D2LastTopSet {
  weight: number;
  reps: number;
}

export function suggestD2NextTopSet(
  d2Tag: D2Tag,
  lastTopSet: D2LastTopSet | null,
  category: Exercise['category'],
  loadConstraints?: GymLoadConstraints | null,
): D2Advice {
  if (!lastTopSet) return { action: 'no-history' };
  const { weight, reps } = lastTopSet;

  // SAFE exercises never get a forced weight increase: beat last time's reps,
  // or add a drop set (the UI offers that separately via Set.isDropSet).
  if (d2Tag === 'SAFE') {
    return { action: 'hold-beat-reps', weight };
  }

  if (reps > D2_REPS_HOLD_MAX) {
    const delta = weightIncrement(category);
    const target = constrainGymWeight(weight + delta, weight, loadConstraints);
    return { action: 'increase-weight', weight: target, delta: roundWeight(target - weight, 2) };
  }

  if (reps < D2_REPS_TOO_HEAVY_BELOW) {
    const delta = weightIncrement(category);
    const target = Math.max(0, constrainGymWeight(weight - delta, weight, loadConstraints));
    return { action: 'drop-back', weight: target, delta: roundWeight(target - weight, 2) };
  }

  return { action: 'hold-beat-reps', weight };
}

// ------------------------------------------------------------
// 1.2 / 1.3 - set flow
// ------------------------------------------------------------
export type D2SetKind = 'warmup' | 'heavy' | 'top' | 'working';

export interface D2PlannedSet {
  kind: D2SetKind;
  targetRepsMin: number;
  targetRepsMax: number;
}

// Drop sets are always optional and user-triggered (Set.isDropSet), so they
// are never part of the planned flow itself.
export function buildD2SetFlow(d2Tag: D2Tag, skipWarmup: boolean): D2PlannedSet[] {
  if (d2Tag === 'SAFE') {
    return [{ kind: 'working', targetRepsMin: 8, targetRepsMax: 12 }];
  }

  const flow: D2PlannedSet[] = [];
  if (!skipWarmup) {
    flow.push({ kind: 'warmup', targetRepsMin: 15, targetRepsMax: 25 });
  }
  flow.push({ kind: 'heavy', targetRepsMin: 10, targetRepsMax: 12 });
  flow.push({ kind: 'top', targetRepsMin: 6, targetRepsMax: 10 });
  return flow;
}

// Whether to skip the warm-up ramp for this exercise: true once a set for the
// same muscle group has already been logged this session (spec 1.3).
export function shouldSkipWarmup(
  workedMuscleGroupsThisSession: readonly MuscleGroup[],
  muscleGroup: MuscleGroup,
): boolean {
  return workedMuscleGroupsThisSession.includes(muscleGroup);
}

// ------------------------------------------------------------
// 1.5 - pain button
// ------------------------------------------------------------
export interface PainDropSet {
  weight: number;
  reps: number;
}

// Option A: a drop set at half weight, same reps.
export function painDropSet(lastSet: { weight: number; reps: number }): PainDropSet {
  return { weight: roundWeight(lastSet.weight / 2, 2), reps: lastSet.reps };
}

// Option B: pre-mapped similar exercises (spec examples), matched by catalog
// name. A name with no entry here just has no suggested swap - the user can
// still pick one manually in the swap-exercise UI.
export const PAIN_SWAP_MAP: Readonly<Record<string, string>> = {
  'Seated leg curl': 'Lying leg curl',
  'Lying leg curl': 'Seated leg curl',
  'EZ-bar curl': 'Hammer curl (dumbbell)',
  'Standing cable curl (straight bar)': 'Hammer curl (dumbbell)',
  'Triceps pushdown (rope)': 'Overhead cable triceps extension',
  'EZ-bar skull crusher': 'Overhead cable triceps extension',
};

export function suggestPainSwap(exerciseName: string): string | null {
  return PAIN_SWAP_MAP[exerciseName] ?? null;
}

// ------------------------------------------------------------
// 1.6 - D2-day warning
// ------------------------------------------------------------
// Non-blocking: today is not a good day to chase a new max, either because
// the session is fasted or because the diet plan (lib/diet.ts, once it
// exists) marks today as a low-carb day.
export function shouldShowD2DayWarning(isFastedSession: boolean, isLowCarbDay: boolean): boolean {
  return isFastedSession || isLowCarbDay;
}
