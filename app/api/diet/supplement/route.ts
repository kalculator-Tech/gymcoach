import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { handleApiError, parseJsonBody, requireApiUserId } from '@/lib/api';
import { startOfDay } from '@/lib/diet';
import { supplementLogInputSchema } from '@/lib/schemas/diet';

// POST /api/diet/supplement: sets today's taken/not-taken state for one item
// of the fixed daily supplement checklist (spec 3.5).
export async function POST(req: Request) {
  try {
    const userId = await requireApiUserId();
    const data = await parseJsonBody(req, supplementLogInputSchema);
    const today = startOfDay(new Date());
    const log = await db.supplementLog.upsert({
      where: {
        userId_date_supplement: { userId, date: today, supplement: data.supplement },
      },
      create: { userId, date: today, supplement: data.supplement, taken: data.taken },
      update: { taken: data.taken, loggedAt: new Date() },
    });
    return NextResponse.json(log, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
