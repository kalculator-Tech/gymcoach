import { describe, it, expect } from 'vitest';
import {
  suggestD2NextTopSet,
  buildD2SetFlow,
  shouldSkipWarmup,
  painDropSet,
  suggestPainSwap,
  shouldShowD2DayWarning,
} from './d2';

describe('suggestD2NextTopSet', () => {
  it('reports no-history with no last top set', () => {
    expect(suggestD2NextTopSet('D2', null, 'COMPOUND')).toEqual({ action: 'no-history' });
  });

  it('D2 tag: adds weight when the top set went above 10 reps', () => {
    const advice = suggestD2NextTopSet('D2', { weight: 100, reps: 11 }, 'COMPOUND');
    expect(advice).toEqual({ action: 'increase-weight', weight: 102.5, delta: 2.5 });
  });

  it('D2 tag: holds and asks to beat reps in the 6-10 range', () => {
    expect(suggestD2NextTopSet('D2', { weight: 100, reps: 10 }, 'COMPOUND')).toEqual({
      action: 'hold-beat-reps',
      weight: 100,
    });
    expect(suggestD2NextTopSet('D2', { weight: 100, reps: 6 }, 'COMPOUND')).toEqual({
      action: 'hold-beat-reps',
      weight: 100,
    });
  });

  it('D2 tag: drops back a step under 6 reps (weight was too heavy)', () => {
    const advice = suggestD2NextTopSet('D2', { weight: 100, reps: 5 }, 'COMPOUND');
    expect(advice).toEqual({ action: 'drop-back', weight: 97.5, delta: -2.5 });
  });

  it('D2 tag: uses the isolation increment for a non-compound exercise', () => {
    const advice = suggestD2NextTopSet('D2', { weight: 20, reps: 12 }, 'ISOLATION');
    expect(advice).toEqual({ action: 'increase-weight', weight: 21, delta: 1 });
  });

  it('D2 tag: a drop-back never goes negative', () => {
    const advice = suggestD2NextTopSet('D2', { weight: 1, reps: 3 }, 'COMPOUND');
    expect(advice.action).toBe('drop-back');
    expect((advice as { weight: number }).weight).toBeGreaterThanOrEqual(0);
  });

  it('SAFE tag: never suggests more weight, regardless of reps', () => {
    expect(suggestD2NextTopSet('SAFE', { weight: 40, reps: 20 }, 'ISOLATION')).toEqual({
      action: 'hold-beat-reps',
      weight: 40,
    });
    expect(suggestD2NextTopSet('SAFE', { weight: 40, reps: 3 }, 'ISOLATION')).toEqual({
      action: 'hold-beat-reps',
      weight: 40,
    });
  });
});

describe('buildD2SetFlow', () => {
  it('D2 tag with no skip: warm-up, heavy, top', () => {
    const flow = buildD2SetFlow('D2', false);
    expect(flow.map((s) => s.kind)).toEqual(['warmup', 'heavy', 'top']);
  });

  it('D2 tag with skip: heavy, top only (no warm-up)', () => {
    const flow = buildD2SetFlow('D2', true);
    expect(flow.map((s) => s.kind)).toEqual(['heavy', 'top']);
  });

  it('SAFE tag: a single working-set slot regardless of skip', () => {
    expect(buildD2SetFlow('SAFE', false).map((s) => s.kind)).toEqual(['working']);
    expect(buildD2SetFlow('SAFE', true).map((s) => s.kind)).toEqual(['working']);
  });
});

describe('shouldSkipWarmup', () => {
  it('skips once the muscle group was already worked this session', () => {
    expect(shouldSkipWarmup(['CHEST', 'TRICEPS'], 'TRICEPS')).toBe(true);
  });

  it('does not skip for a fresh muscle group', () => {
    expect(shouldSkipWarmup(['CHEST'], 'BACK_WIDTH')).toBe(false);
  });
});

describe('painDropSet', () => {
  it('halves the weight and keeps the same reps', () => {
    expect(painDropSet({ weight: 60, reps: 8 })).toEqual({ weight: 30, reps: 8 });
  });

  it('rounds the halved weight to 2 decimals', () => {
    expect(painDropSet({ weight: 25, reps: 10 })).toEqual({ weight: 12.5, reps: 10 });
  });
});

describe('suggestPainSwap', () => {
  it('returns the mapped substitute for a known exercise', () => {
    expect(suggestPainSwap('Seated leg curl')).toBe('Lying leg curl');
    expect(suggestPainSwap('EZ-bar curl')).toBe('Hammer curl (dumbbell)');
  });

  it('returns null for an exercise with no mapped substitute', () => {
    expect(suggestPainSwap('Barbell bench press')).toBeNull();
  });
});

describe('shouldShowD2DayWarning', () => {
  it('warns on a fasted session', () => {
    expect(shouldShowD2DayWarning(true, false)).toBe(true);
  });

  it('warns on a low-carb day', () => {
    expect(shouldShowD2DayWarning(false, true)).toBe(true);
  });

  it('does not warn otherwise', () => {
    expect(shouldShowD2DayWarning(false, false)).toBe(false);
  });
});
