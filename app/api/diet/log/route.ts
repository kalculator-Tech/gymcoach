import { NextResponse } from 'next/server';
import { Prisma } from '@/prisma/generated/client';
import { db } from '@/lib/db';
import { ApiError, handleApiError, parseJsonBody, requireApiUserId } from '@/lib/api';
import { dayTypeForDate, startOfDay, weekStart as weekStartOf } from '@/lib/diet';
import { dietLogInputSchema } from '@/lib/schemas/diet';

// POST /api/diet/log: logs one meal slot for today - a menu option, a cheat
// meal, or "ate something else" (spec 3.1, 3.3). Re-logging the same slot on
// the same day replaces the previous entry (upsert on userId+date+mealSlotId).
export async function POST(req: Request) {
  try {
    const userId = await requireApiUserId();
    const data = await parseJsonBody(req, dietLogInputSchema);

    const slot = await db.mealSlot.findUnique({ where: { id: data.mealSlotId } });
    if (!slot || slot.userId !== userId) {
      throw new ApiError(404, 'Meal slot not found.');
    }

    const settings = await db.dietCycleSettings.findUnique({ where: { userId } });
    const today = startOfDay(new Date());
    const dayType = dayTypeForDate(today, settings?.highDayOfWeek ?? 6);

    if (data.isCheatMeal) {
      if (dayType !== 'HIGH') {
        throw new ApiError(400, 'The cheat meal is only available on the high day.');
      }
      const weekStart = weekStartOf(today);
      try {
        const [, log] = await db.$transaction([
          db.cheatMealUsage.create({ data: { userId, weekStart, mealSlotId: data.mealSlotId } }),
          db.dietLog.upsert({
            where: { userId_date_mealSlotId: { userId, date: today, mealSlotId: data.mealSlotId } },
            create: {
              userId,
              date: today,
              mealSlotId: data.mealSlotId,
              dayType,
              isCheatMeal: true,
            },
            update: {
              dayType,
              mealOptionId: null,
              isOther: false,
              otherNote: null,
              isCheatMeal: true,
              loggedAt: new Date(),
            },
          }),
        ]);
        return NextResponse.json(log, { status: 201 });
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          throw new ApiError(409, 'The cheat meal was already used this cycle.');
        }
        throw err;
      }
    }

    if (data.mealOptionId) {
      const option = await db.mealOption.findUnique({ where: { id: data.mealOptionId } });
      if (!option || option.mealSlotId !== data.mealSlotId) {
        throw new ApiError(404, 'Meal option not found.');
      }
      if (option.dayType !== dayType) {
        throw new ApiError(400, "That option is not on today's menu.");
      }
    }

    const log = await db.dietLog.upsert({
      where: { userId_date_mealSlotId: { userId, date: today, mealSlotId: data.mealSlotId } },
      create: {
        userId,
        date: today,
        mealSlotId: data.mealSlotId,
        dayType,
        mealOptionId: data.mealOptionId ?? null,
        isOther: data.isOther ?? false,
        otherNote: data.otherNote ?? null,
      },
      update: {
        dayType,
        mealOptionId: data.mealOptionId ?? null,
        isOther: data.isOther ?? false,
        otherNote: data.otherNote ?? null,
        isCheatMeal: false,
        loggedAt: new Date(),
      },
    });
    return NextResponse.json(log, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

// DELETE /api/diet/log?mealSlotId=...: undoes today's log for one slot. If it
// was the cheat meal, also frees the cycle's cheat-meal usage.
export async function DELETE(req: Request) {
  try {
    const userId = await requireApiUserId();
    const mealSlotId = new URL(req.url).searchParams.get('mealSlotId');
    if (!mealSlotId) {
      throw new ApiError(400, 'mealSlotId is required.');
    }
    const today = startOfDay(new Date());
    const existing = await db.dietLog.findUnique({
      where: { userId_date_mealSlotId: { userId, date: today, mealSlotId } },
    });
    if (!existing) {
      throw new ApiError(404, 'No log for that slot today.');
    }
    if (existing.isCheatMeal) {
      await db.$transaction([
        db.dietLog.delete({
          where: { userId_date_mealSlotId: { userId, date: today, mealSlotId } },
        }),
        db.cheatMealUsage.deleteMany({
          where: { userId, weekStart: weekStartOf(today), mealSlotId },
        }),
      ]);
    } else {
      await db.dietLog.delete({
        where: { userId_date_mealSlotId: { userId, date: today, mealSlotId } },
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
