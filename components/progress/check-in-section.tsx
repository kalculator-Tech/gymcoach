'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormatter } from 'next-intl';
import { toast } from 'sonner';
import { CalendarCheck } from 'lucide-react';
import type { WeightUnit } from '@/lib/prisma-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { fromDisplayWeight, unitLabel } from '@/lib/units';
import { fromDisplayLength } from '@/lib/measurement';

export interface CheckInView {
  id: string;
  date: string; // ISO
  isSixWeek: boolean;
  notes: string | null;
}

interface Props {
  unit: WeightUnit;
  checkIns: CheckInView[];
}

// D2 Coach personal layer (Phase 4): one action that logs a weekly check-in
// (weight, waist, optional photo) through GymCoach's existing bodyweight,
// measurement and progress-photo endpoints, plus a week-6 variant (front /
// side / back photos and notes on fit, energy, strength). The before/after
// photo compare already on this page (PhotosCard) covers comparing any two
// dates, so it is not duplicated here. Hardcoded English, same precedent as
// the rest of this fork's own UI.
export function CheckInSection({ unit, checkIns }: Props) {
  const router = useRouter();
  const format = useFormatter();
  const metric = unit !== 'LB';

  const [open, setOpen] = useState(false);
  const [isSixWeek, setIsSixWeek] = useState(false);
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const photoRef = useRef<HTMLInputElement>(null);
  const frontRef = useRef<HTMLInputElement>(null);
  const sideRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);

  function reset() {
    setIsSixWeek(false);
    setWeight('');
    setWaist('');
    setNotes('');
    if (photoRef.current) photoRef.current.value = '';
    if (frontRef.current) frontRef.current.value = '';
    if (sideRef.current) sideRef.current.value = '';
    if (backRef.current) backRef.current.value = '';
  }

  async function uploadPhoto(file: File, note: string) {
    const res = await fetch(`/api/progress-photos?note=${encodeURIComponent(note)}`, {
      method: 'POST',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });
    if (!res.ok) {
      toast.error(`Could not upload the ${note.toLowerCase()} photo.`);
    }
  }

  async function submit() {
    const weightNum = Number(weight);
    const waistNum = Number(waist);
    if (!weight || Number.isNaN(weightNum)) {
      toast.error('Enter your weight.');
      return;
    }
    if (!waist || Number.isNaN(waistNum)) {
      toast.error('Enter your waist measurement.');
      return;
    }

    setBusy(true);
    try {
      const [weightRes, waistRes] = await Promise.all([
        fetch('/api/bodyweight', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ weightKg: fromDisplayWeight(weightNum, unit) }),
        }),
        fetch('/api/measurements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            site: 'WAIST',
            valueCm: fromDisplayLength(waistNum, metric),
          }),
        }),
      ]);
      if (!weightRes.ok || !waistRes.ok) {
        toast.error('Could not save the weight or waist measurement.');
        return;
      }

      if (isSixWeek) {
        const slots: [string, HTMLInputElement | null][] = [
          ['Week 6 check-in - front', frontRef.current],
          ['Week 6 check-in - side', sideRef.current],
          ['Week 6 check-in - back', backRef.current],
        ];
        for (const [note, input] of slots) {
          const file = input?.files?.[0];
          if (file) await uploadPhoto(file, note);
        }
      } else {
        const file = photoRef.current?.files?.[0];
        if (file) await uploadPhoto(file, 'Weekly check-in');
      }

      const checkInRes = await fetch('/api/check-ins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isSixWeek,
          notes: notes.trim() || undefined,
        }),
      });
      if (!checkInRes.ok) {
        toast.error('Logged weight and waist, but the check-in record failed to save.');
        return;
      }

      toast.success('Check-in logged.');
      reset();
      setOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <CalendarCheck className="size-4" />
          Check-ins
        </h2>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!open ? (
          <Button type="button" onClick={() => setOpen(true)} className="self-start">
            Log a check-in
          </Button>
        ) : (
          <div className="flex flex-col gap-3 rounded-md border p-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="checkin-weight">Weight ({unitLabel(unit)})</Label>
                <Input
                  id="checkin-weight"
                  type="number"
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="checkin-waist">Waist ({metric ? 'cm' : 'in'})</Label>
                <Input
                  id="checkin-waist"
                  type="number"
                  inputMode="decimal"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isSixWeek}
                onChange={(e) => setIsSixWeek(e.target.checked)}
              />
              This is my week-6 check-in (front/side/back photos + notes)
            </label>

            {isSixWeek ? (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="checkin-front">Front</Label>
                    <Input
                      id="checkin-front"
                      ref={frontRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="checkin-side">Side</Label>
                    <Input
                      id="checkin-side"
                      ref={sideRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="checkin-back">Back</Label>
                    <Input
                      id="checkin-back"
                      ref={backRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="checkin-notes">
                    Notes: clothes fit, energy, strength
                  </Label>
                  <Textarea
                    id="checkin-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-1">
                <Label htmlFor="checkin-photo">Photo (optional)</Label>
                <Input
                  id="checkin-photo"
                  ref={photoRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                />
              </div>
            )}

            <div className="flex gap-2">
              <Button type="button" disabled={busy} onClick={submit}>
                {busy ? 'Saving...' : 'Save check-in'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  reset();
                  setOpen(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {checkIns.length > 0 && (
          <ul className="flex flex-col gap-1.5 text-sm">
            {checkIns.slice(0, 8).map((c) => (
              <li key={c.id} className="flex items-start gap-2">
                <span className="shrink-0 text-muted-foreground">
                  {format.dateTime(new Date(c.date), {
                    year: 'numeric',
                    month: 'short',
                    day: '2-digit',
                  })}
                </span>
                {c.isSixWeek && <Badge variant="secondary">Week 6</Badge>}
                {c.notes && <span className="truncate text-muted-foreground">{c.notes}</span>}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
