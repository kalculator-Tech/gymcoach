import { describe, it, expect } from 'vitest';
import { checkInInputSchema } from './check-in';

describe('checkInInputSchema', () => {
  it('accepts an empty body (weight/waist/photos are logged separately)', () => {
    const result = checkInInputSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('accepts a week-6 check-in with notes', () => {
    const result = checkInInputSchema.safeParse({
      isSixWeek: true,
      notes: 'Clothes fitting looser, energy good, strength up on bench.',
    });
    expect(result.success).toBe(true);
  });

  it('trims notes and rejects an overlong note', () => {
    const trimmed = checkInInputSchema.safeParse({ notes: '  hello  ' });
    expect(trimmed.success).toBe(true);
    if (trimmed.success) expect(trimmed.data.notes).toBe('hello');

    const tooLong = checkInInputSchema.safeParse({ notes: 'a'.repeat(1001) });
    expect(tooLong.success).toBe(false);
  });
});
