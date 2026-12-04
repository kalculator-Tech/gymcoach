import { z } from 'zod';

export const checkInInputSchema = z.object({
  isSixWeek: z.boolean().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type CheckInInput = z.infer<typeof checkInInputSchema>;
