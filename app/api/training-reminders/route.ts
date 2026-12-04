import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { handleApiError, parseJsonBody, requireApiUserId } from '@/lib/api';
import { trainingRemindersInputSchema } from '@/lib/schemas/d2-split';

// D2 Coach personal layer (Phase 2): standing reminders that accompany
// whichever split template is active (cardio rule, abs frequency target).
export async function PUT(req: Request) {
  try {
    const userId = await requireApiUserId();
    const data = await parseJsonBody(req, trainingRemindersInputSchema);
    const updated = await db.user.update({
      where: { id: userId },
      data: {
        // Empty after trim -> store null (a clear), not an empty string.
        ...(data.cardioRule !== undefined
          ? { cardioRule: data.cardioRule ? data.cardioRule : null }
          : {}),
        ...(data.absTargetPerWeek !== undefined
          ? { absTargetPerWeek: data.absTargetPerWeek }
          : {}),
      },
      select: { cardioRule: true, absTargetPerWeek: true },
    });
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
