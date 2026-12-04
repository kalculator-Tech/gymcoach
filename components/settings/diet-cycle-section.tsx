'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const WEEKDAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
];

interface Props {
  initialHighDayOfWeek: number;
  initialCheatMealTargetKcal: number;
}

// D2 Coach personal layer (Phase 3): which weekday is the carb-up day, and
// the cheat-meal calorie target. Hardcoded English, same precedent as the
// rest of this fork's own UI (not part of upstream GymCoach's i18n).
export function DietCycleSection({ initialHighDayOfWeek, initialCheatMealTargetKcal }: Props) {
  const [highDayOfWeek, setHighDayOfWeek] = useState(initialHighDayOfWeek);
  const [cheatMealTargetKcal, setCheatMealTargetKcal] = useState(initialCheatMealTargetKcal);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/diet/cycle-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ highDayOfWeek, cheatMealTargetKcal }),
      });
      if (!res.ok) {
        toast.error('Could not save the diet cycle.');
        return;
      }
      toast.success('Saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <h2 className="text-base font-semibold">Diet cycle</h2>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="space-y-2">
          <Label htmlFor="highDayOfWeek">High (carb-up) day</Label>
          <Select
            value={String(highDayOfWeek)}
            onValueChange={(v) => setHighDayOfWeek(Number(v))}
          >
            <SelectTrigger id="highDayOfWeek">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WEEKDAYS.map((d) => (
                <SelectItem key={d.value} value={String(d.value)}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Every other day of the week is a low day. Pick a day you actually train.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cheatMealTargetKcal">Cheat-meal target (kcal)</Label>
          <Input
            id="cheatMealTargetKcal"
            type="number"
            inputMode="numeric"
            min={400}
            max={1500}
            value={cheatMealTargetKcal}
            onChange={(e) => setCheatMealTargetKcal(Number(e.target.value))}
          />
        </div>
        <Button onClick={save} disabled={saving} className="self-start">
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </CardContent>
    </Card>
  );
}
