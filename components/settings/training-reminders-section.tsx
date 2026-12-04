'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  initialCardioRule: string | null;
  initialAbsTargetPerWeek: number;
}

// D2 Coach personal layer (Phase 2): standing reminders that accompany
// whichever split template is active - not enforced or tracked, just shown
// on the Programs page. Hardcoded English, same precedent as the rest of
// this fork's own UI.
export function TrainingRemindersSection({
  initialCardioRule,
  initialAbsTargetPerWeek,
}: Props) {
  const [cardioRule, setCardioRule] = useState(initialCardioRule ?? '');
  const [absTargetPerWeek, setAbsTargetPerWeek] = useState(initialAbsTargetPerWeek);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/training-reminders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardioRule, absTargetPerWeek }),
      });
      if (!res.ok) {
        toast.error('Could not save the training reminders.');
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
        <h2 className="text-base font-semibold">Training reminders</h2>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="space-y-2">
          <Label htmlFor="cardioRule">Cardio rule</Label>
          <Input
            id="cardioRule"
            placeholder="e.g. 20 min stairs, 5x/week, not on leg day"
            value={cardioRule}
            onChange={(e) => setCardioRule(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="absTargetPerWeek">Abs target (times/week)</Label>
          <Input
            id="absTargetPerWeek"
            type="number"
            inputMode="numeric"
            min={0}
            max={14}
            value={absTargetPerWeek}
            onChange={(e) => setAbsTargetPerWeek(Number(e.target.value))}
          />
        </div>
        <Button onClick={save} disabled={saving} className="self-start">
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </CardContent>
    </Card>
  );
}
