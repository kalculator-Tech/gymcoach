import { describe, it, expect } from 'vitest';
import { d2SplitTemplates, getD2SplitTemplateBySlug } from './d2-split-templates';

describe('D2 split templates', () => {
  it('ships both splits from the Phase 2 spec', () => {
    const slugs = d2SplitTemplates.map((t) => t.slug);
    expect(slugs).toContain('d2-split-a-weekday');
    expect(slugs).toContain('d2-split-b-ppl-rotating');
  });

  it('has unique slugs', () => {
    const slugs = d2SplitTemplates.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every template has display metadata and at least one day', () => {
    for (const t of d2SplitTemplates) {
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.summary.length).toBeGreaterThan(0);
      expect(t.days.length).toBeGreaterThan(0);
    }
  });

  it('Split A pins every day to a weekday, skipping the two off days', () => {
    const splitA = getD2SplitTemplateBySlug('d2-split-a-weekday');
    expect(splitA).toBeDefined();
    expect(splitA!.days).toHaveLength(5);
    for (const d of splitA!.days) {
      expect(d.dayOfWeek).not.toBeNull();
      expect(d.dayOfWeek).toBeGreaterThanOrEqual(1);
      expect(d.dayOfWeek).toBeLessThanOrEqual(7);
    }
    // Wednesday (3) and Sunday (7) are the "off" days and are absent.
    const days = splitA!.days.map((d) => d.dayOfWeek);
    expect(days).not.toContain(3);
    expect(days).not.toContain(7);
  });

  it('Split B rotates independently of the calendar week', () => {
    const splitB = getD2SplitTemplateBySlug('d2-split-b-ppl-rotating');
    expect(splitB).toBeDefined();
    expect(splitB!.days).toHaveLength(3);
    for (const d of splitB!.days) {
      expect(d.dayOfWeek).toBeNull();
    }
  });

  it('looks up a template by slug and returns undefined for an unknown slug', () => {
    expect(getD2SplitTemplateBySlug('d2-split-b-ppl-rotating')?.name).toContain('Split B');
    expect(getD2SplitTemplateBySlug('does-not-exist')).toBeUndefined();
  });
});
