import { describe, it, expect } from 'vitest';
import { exerciseInputSchema } from './exercise';

describe('exerciseInputSchema', () => {
  const valid = { name: 'Bench press', muscleGroup: 'CHEST', category: 'COMPOUND' };

  it('accepts a valid exercise and applies defaults', () => {
    const parsed = exerciseInputSchema.parse(valid);
    expect(parsed.defaultRestSec).toBe(90);
    expect(parsed.usesBodyweight).toBe(false);
  });

  it('trims the name and rejects an empty one', () => {
    expect(exerciseInputSchema.parse({ ...valid, name: '  Squat  ' }).name).toBe('Squat');
    expect(exerciseInputSchema.safeParse({ ...valid, name: '  ' }).success).toBe(false);
  });

  it('rejects an unknown muscle group or category', () => {
    expect(exerciseInputSchema.safeParse({ ...valid, muscleGroup: 'NECK' }).success).toBe(false);
    expect(exerciseInputSchema.safeParse({ ...valid, category: 'STRETCHING' }).success).toBe(false);
  });

  it('accepts the CARDIO category (issue #133)', () => {
    expect(exerciseInputSchema.safeParse({ ...valid, category: 'CARDIO' }).success).toBe(true);
  });

  it('coerces usesBodyweight with JS Boolean semantics (any non-empty string is true)', () => {
    // z.coerce.boolean() is Boolean(value): an empty string is false, and ANY
    // non-empty string (even "false") is true. Documented here so the footgun
    // is explicit; callers should send real booleans, not string flags.
    expect(exerciseInputSchema.parse({ ...valid, usesBodyweight: true }).usesBodyweight).toBe(true);
    expect(exerciseInputSchema.parse({ ...valid, usesBodyweight: '' }).usesBodyweight).toBe(false);
    expect(exerciseInputSchema.parse({ ...valid, usesBodyweight: 'false' }).usesBodyweight).toBe(
      true,
    );
  });

  it('enforces the default-rest-time range', () => {
    expect(exerciseInputSchema.safeParse({ ...valid, defaultRestSec: 5 }).success).toBe(false);
    expect(exerciseInputSchema.safeParse({ ...valid, defaultRestSec: 601 }).success).toBe(false);
  });

  // D2 training-method tag (personal layer): optional and nullable, so an
  // untagged exercise and a request that omits it entirely both validate.
  describe('d2Tag', () => {
    it('defaults to undefined when omitted', () => {
      expect(exerciseInputSchema.parse(valid).d2Tag).toBeUndefined();
    });

    it('accepts null (explicitly untagged)', () => {
      expect(exerciseInputSchema.parse({ ...valid, d2Tag: null }).d2Tag).toBeNull();
    });

    it('accepts D2 and SAFE', () => {
      expect(exerciseInputSchema.parse({ ...valid, d2Tag: 'D2' }).d2Tag).toBe('D2');
      expect(exerciseInputSchema.parse({ ...valid, d2Tag: 'SAFE' }).d2Tag).toBe('SAFE');
    });

    it('rejects an unknown tag', () => {
      expect(exerciseInputSchema.safeParse({ ...valid, d2Tag: 'HEAVY' }).success).toBe(false);
    });
  });
});
