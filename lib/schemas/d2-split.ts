import { z } from 'zod';

export const d2SplitSelectionSchema = z.object({
  slug: z.string().min(1),
});

export const trainingRemindersInputSchema = z.object({
  cardioRule: z.string().trim().max(200).optional(),
  absTargetPerWeek: z.coerce.number().int().min(0).max(14).optional(),
});
