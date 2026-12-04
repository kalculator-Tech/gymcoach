import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { handleApiError, parseJsonBody, requireApiUserId } from '@/lib/api';
import { dietCycleSettingsInputSchema } from '@/lib/schemas/diet';

// PUT /api/diet/cycle-settings: sets which weekday is the high (carb-up) day
// and the cheat-meal calorie target (spec 3.2, 3.3). One row per user.
export async function PUT(req: Request) {
  try {
    const userId = await requireApiUserId();
    const data = await parseJsonBody(req, dietCycleSettingsInputSchema);
    const settings = await db.dietCycleSettings.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
    return NextResponse.json(settings);
  } catch (err) {
    return handleApiError(err);
  }
}
