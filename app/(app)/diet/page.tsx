import { Utensils } from 'lucide-react';
import { requireSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { cheatMealAvailable, dayTypeForDate, shouldShowSlot, startOfDay, weekStart } from '@/lib/diet';
import { DietClient } from '@/components/diet/diet-client';

export default async function DietPage() {
  const auth = await requireSession();
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [settings, slots, logsToday, supplementLogsToday, sessionToday, cheatUsage] =
    await Promise.all([
      db.dietCycleSettings.findUnique({ where: { userId: auth.userId } }),
      db.mealSlot.findMany({
        where: { userId: auth.userId },
        orderBy: { order: 'asc' },
        include: { options: { orderBy: { order: 'asc' }, include: { foods: { orderBy: { order: 'asc' } } } } },
      }),
      db.dietLog.findMany({ where: { userId: auth.userId, date: today } }),
      db.supplementLog.findMany({ where: { userId: auth.userId, date: today } }),
      db.session.findFirst({ where: { userId: auth.userId, startedAt: { gte: today, lt: tomorrow } } }),
      db.cheatMealUsage.findUnique({
        where: { userId_weekStart: { userId: auth.userId, weekStart: weekStart(today) } },
      }),
    ]);

  const highDayOfWeek = settings?.highDayOfWeek ?? 6;
  const dayType = dayTypeForDate(today, highDayOfWeek);
  const hasTrainingSessionToday = sessionToday != null;

  const slotsView = slots
    .filter((s) => shouldShowSlot(s.trainingOnly, hasTrainingSessionToday))
    .map((s) => {
      const log = logsToday.find((l) => l.mealSlotId === s.id) ?? null;
      return {
        id: s.id,
        name: s.name,
        timeOfDay: s.timeOfDay,
        trainingOnly: s.trainingOnly,
        options: s.options
          .filter((o) => o.dayType === dayType)
          .map((o) => ({
            id: o.id,
            label: o.label,
            foods: o.foods.map((f) => ({ food: f.food, grams: f.grams })),
          })),
        log: log
          ? {
              mealOptionId: log.mealOptionId,
              isOther: log.isOther,
              otherNote: log.otherNote,
              isCheatMeal: log.isCheatMeal,
            }
          : null,
      };
    });

  return (
    <main className="flex-1 px-4 py-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <Utensils className="size-6" />
          <h1 className="text-2xl font-bold tracking-tight">Diet</h1>
        </div>
        <DietClient
          dayType={dayType}
          cheatMealTargetKcal={settings?.cheatMealTargetKcal ?? 875}
          cheatAvailable={cheatMealAvailable(dayType, cheatUsage != null)}
          slots={slotsView}
          supplementsTaken={supplementLogsToday.filter((s) => s.taken).map((s) => s.supplement)}
        />
      </div>
    </main>
  );
}
