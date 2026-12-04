import { describe, it, expect } from 'vitest';
import {
  cheatMealAvailable,
  dayTypeForDate,
  isoWeekdayMondayFirst,
  shouldShowSlot,
  startOfDay,
  weekStart,
} from './diet';

// Local-time dates throughout (new Date(y, m, d, ...)), not UTC ISO strings,
// so these pass regardless of the machine's time zone - lib/diet.ts is
// deliberately local-time, not UTC (see its file comment).

describe('isoWeekdayMondayFirst', () => {
  it('maps Monday..Sunday to 1..7', () => {
    // 2026-07-06 is a Monday.
    expect(isoWeekdayMondayFirst(new Date(2026, 6, 6, 12))).toBe(1);
    expect(isoWeekdayMondayFirst(new Date(2026, 6, 7, 12))).toBe(2);
    expect(isoWeekdayMondayFirst(new Date(2026, 6, 11, 12))).toBe(6); // Saturday
    expect(isoWeekdayMondayFirst(new Date(2026, 6, 12, 12))).toBe(7); // Sunday
  });
});

describe('dayTypeForDate', () => {
  it('is HIGH only on the configured weekday', () => {
    const saturday = new Date(2026, 6, 11, 12);
    expect(dayTypeForDate(saturday, 6)).toBe('HIGH');
    expect(dayTypeForDate(saturday, 1)).toBe('LOW');
  });

  it('defaults to LOW on every other day of a 6-low/1-high week', () => {
    const days = [6, 7, 8, 9, 10, 12];
    for (const d of days) {
      expect(dayTypeForDate(new Date(2026, 6, d, 12), 6)).toBe('LOW');
    }
  });
});

describe('startOfDay', () => {
  it('truncates to local midnight', () => {
    const d = startOfDay(new Date(2026, 6, 11, 23, 45));
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(6);
    expect(d.getDate()).toBe(11);
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
  });
});

describe('weekStart', () => {
  it('returns the Monday of the week for any day in it', () => {
    const monday = new Date(2026, 6, 6);
    expect(weekStart(new Date(2026, 6, 6, 9)).getTime()).toBe(monday.getTime());
    expect(weekStart(new Date(2026, 6, 9, 23)).getTime()).toBe(monday.getTime());
    expect(weekStart(new Date(2026, 6, 12, 0)).getTime()).toBe(monday.getTime()); // Sunday
  });

  it('rolls over at the month/year boundary', () => {
    // 2027-01-01 is a Friday; its week starts Monday 2026-12-28.
    const expected = new Date(2026, 11, 28);
    expect(weekStart(new Date(2027, 0, 1, 12)).getTime()).toBe(expected.getTime());
  });
});

describe('cheatMealAvailable', () => {
  it('is only available on a HIGH day not already used this week', () => {
    expect(cheatMealAvailable('HIGH', false)).toBe(true);
    expect(cheatMealAvailable('HIGH', true)).toBe(false);
    expect(cheatMealAvailable('LOW', false)).toBe(false);
  });
});

describe('shouldShowSlot', () => {
  it('hides a training-only slot on a non-training day', () => {
    expect(shouldShowSlot(true, false)).toBe(false);
    expect(shouldShowSlot(true, true)).toBe(true);
  });

  it('always shows a normal slot', () => {
    expect(shouldShowSlot(false, false)).toBe(true);
    expect(shouldShowSlot(false, true)).toBe(true);
  });
});
