import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { handleApiError, parseJsonBody, requireApiUserId } from '@/lib/api';
import { checkInInputSchema } from '@/lib/schemas/check-in';

// D2 Coach personal layer (Phase 4): the check-in event itself (date,
// whether it's the week-6 one, free-text notes). Weight, waist and photos
// are logged through the existing bodyweight/measurements/progress-photos
// routes in the same client action; this route does not touch them.
export async function GET() {
  try {
    const userId = await requireApiUserId();
    const checkIns = await db.checkIn.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
    return NextResponse.json(checkIns);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireApiUserId();
    const data = await parseJsonBody(req, checkInInputSchema);
    const checkIn = await db.checkIn.create({
      data: {
        userId,
        isSixWeek: data.isSixWeek ?? false,
        notes: data.notes ? data.notes : null,
      },
    });
    return NextResponse.json(checkIn, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
