import { z } from 'zod';
import { SupplementType } from '@/lib/prisma-client';

export const supplementTypeValues = Object.values(SupplementType) as [
  SupplementType,
  ...SupplementType[],
];

// Logs one meal slot for today: a chosen menu option, a cheat meal, or
// "ate something else" (free text). Exactly one of mealOptionId / isOther
// must describe what happened, unless this is a cheat meal (spec 3.3), which
// stands on its own and clears any menu choice.
export const dietLogInputSchema = z
  .object({
    mealSlotId: z.string().min(1),
    mealOptionId: z.string().min(1).optional(),
    isOther: z.boolean().optional(),
    otherNote: z.string().trim().max(500).optional(),
    isCheatMeal: z.boolean().optional(),
  })
  .refine(
    (v) => v.isCheatMeal || !!v.mealOptionId !== !!v.isOther,
    'Choose a menu option or describe what you ate, not both.',
  );
export type DietLogInput = z.infer<typeof dietLogInputSchema>;

export const supplementLogInputSchema = z.object({
  supplement: z.enum(supplementTypeValues),
  taken: z.boolean(),
});
export type SupplementLogInput = z.infer<typeof supplementLogInputSchema>;

export const dietCycleSettingsInputSchema = z.object({
  highDayOfWeek: z.coerce.number().int().min(1).max(7),
  cheatMealTargetKcal: z.coerce.number().int().min(400).max(1500).default(875),
});
export type DietCycleSettingsInput = z.infer<typeof dietCycleSettingsInputSchema>;
