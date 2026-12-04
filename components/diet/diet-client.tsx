'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SUPPLEMENTS } from '@/lib/diet';

interface MealOptionView {
  id: string;
  label: string;
  foods: { food: string; grams: number }[];
}

interface SlotLogView {
  mealOptionId: string | null;
  isOther: boolean;
  otherNote: string | null;
  isCheatMeal: boolean;
}

interface SlotView {
  id: string;
  name: string;
  timeOfDay: string;
  trainingOnly: boolean;
  options: MealOptionView[];
  log: SlotLogView | null;
}

interface Props {
  dayType: 'LOW' | 'HIGH';
  cheatMealTargetKcal: number;
  cheatAvailable: boolean;
  slots: SlotView[];
  supplementsTaken: string[];
}

function foodsSummary(foods: { food: string; grams: number }[]): string {
  return foods.map((f) => `${f.food} ${f.grams}g`).join(', ');
}

function slotStatus(slot: SlotView): string | null {
  if (!slot.log) return null;
  if (slot.log.isCheatMeal) return 'Cheat meal';
  if (slot.log.isOther) return slot.log.otherNote ? `Other: ${slot.log.otherNote}` : 'Other';
  const option = slot.options.find((o) => o.id === slot.log?.mealOptionId);
  return option ? option.label : 'Logged';
}

export function DietClient({
  dayType,
  cheatMealTargetKcal,
  cheatAvailable,
  slots,
  supplementsTaken,
}: Props) {
  const router = useRouter();
  const [otherOpenFor, setOtherOpenFor] = useState<string | null>(null);
  const [otherNote, setOtherNote] = useState('');
  const [busySlot, setBusySlot] = useState<string | null>(null);
  const [cheatDialogOpen, setCheatDialogOpen] = useState(false);
  const [takenLocal, setTakenLocal] = useState<Set<string>>(new Set(supplementsTaken));

  async function postLog(mealSlotId: string, body: Record<string, unknown>) {
    setBusySlot(mealSlotId);
    try {
      const res = await fetch('/api/diet/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealSlotId, ...body }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error ?? 'Could not log that meal.');
        return;
      }
      router.refresh();
    } finally {
      setBusySlot(null);
    }
  }

  async function undoLog(mealSlotId: string) {
    setBusySlot(mealSlotId);
    try {
      const res = await fetch(`/api/diet/log?mealSlotId=${encodeURIComponent(mealSlotId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        toast.error('Could not undo that log.');
        return;
      }
      router.refresh();
    } finally {
      setBusySlot(null);
    }
  }

  async function submitOther(mealSlotId: string) {
    await postLog(mealSlotId, { isOther: true, otherNote: otherNote.trim() || undefined });
    setOtherOpenFor(null);
    setOtherNote('');
  }

  async function applyCheatMeal(mealSlotId: string) {
    setCheatDialogOpen(false);
    await postLog(mealSlotId, { isCheatMeal: true });
  }

  async function toggleSupplement(id: string, taken: boolean) {
    const next = new Set(takenLocal);
    if (taken) next.add(id);
    else next.delete(id);
    setTakenLocal(next);
    const res = await fetch('/api/diet/supplement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplement: id, taken }),
    });
    if (!res.ok) {
      toast.error('Could not save that.');
      setTakenLocal(new Set(supplementsTaken));
    }
  }

  const loggedCount = slots.filter((s) => s.log).length;

  return (
    <div className="flex flex-col gap-4">
      <Card className={dayType === 'HIGH' ? 'border-primary/40 bg-primary/5' : undefined}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            Today
            <Badge variant={dayType === 'HIGH' ? 'default' : 'secondary'}>
              {dayType === 'HIGH' ? 'High carb day' : 'Low carb day'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {loggedCount}/{slots.length} meals logged
          </span>
          {cheatAvailable && (
            <Button size="sm" variant="outline" onClick={() => setCheatDialogOpen(true)}>
              Use cheat meal (~{cheatMealTargetKcal} kcal)
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        {slots.map((slot) => {
          const status = slotStatus(slot);
          const busy = busySlot === slot.id;
          return (
            <Card key={slot.id}>
              <CardContent className="flex flex-col gap-2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{slot.name}</p>
                    <p className="text-xs text-muted-foreground">{slot.timeOfDay}</p>
                  </div>
                  {status && (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{status}</Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => undoLog(slot.id)}
                      >
                        Undo
                      </Button>
                    </div>
                  )}
                </div>

                {!status && (
                  <div className="flex flex-wrap gap-2">
                    {slot.options.map((option) => (
                      <Button
                        key={option.id}
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        className="h-auto whitespace-normal py-2 text-left"
                        onClick={() => postLog(slot.id, { mealOptionId: option.id })}
                      >
                        <span>
                          <span className="font-medium">{option.label}</span>
                          <span className="block text-xs text-muted-foreground">
                            {foodsSummary(option.foods)}
                          </span>
                        </span>
                      </Button>
                    ))}
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => {
                        setOtherOpenFor(slot.id);
                        setOtherNote('');
                      }}
                    >
                      Ate something else
                    </Button>
                  </div>
                )}

                {otherOpenFor === slot.id && (
                  <div className="flex flex-col gap-2">
                    <Textarea
                      value={otherNote}
                      onChange={(e) => setOtherNote(e.target.value)}
                      placeholder="What did you eat instead?"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" disabled={busy} onClick={() => submitOther(slot.id)}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setOtherOpenFor(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Supplements</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {SUPPLEMENTS.map((s) => (
            <label
              key={s.id}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-border/40 p-2"
            >
              <span className="text-sm">{s.label}</span>
              <Switch
                checked={takenLocal.has(s.id)}
                onCheckedChange={(checked) => toggleSupplement(s.id, checked)}
              />
            </label>
          ))}
        </CardContent>
      </Card>

      <Dialog open={cheatDialogOpen} onOpenChange={setCheatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Use the cheat meal</DialogTitle>
            <DialogDescription>
              Replaces one meal today (about {cheatMealTargetKcal} kcal). Pick which one.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {slots.map((slot) => (
              <Button
                key={slot.id}
                variant="outline"
                className="justify-start"
                onClick={() => applyCheatMeal(slot.id)}
              >
                {slot.name}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
