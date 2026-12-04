'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { D2SplitTemplate } from '@/lib/programs/d2-split-templates';

interface Props {
  templates: D2SplitTemplate[];
}

// D2 Coach personal layer (Phase 2): picking a week-structure template
// creates a Program with empty Workouts (layout only, no exercises) via
// /api/programs/from-d2-split, then opens the program editor so exercises
// and sets can be added freely. Hardcoded English, same precedent as the
// rest of this fork's own UI (not part of upstream GymCoach's i18n).
export function D2SplitPicker({ templates }: Props) {
  const router = useRouter();
  const [creatingSlug, setCreatingSlug] = useState<string | null>(null);

  async function instantiate(template: D2SplitTemplate) {
    setCreatingSlug(template.slug);
    try {
      const res = await fetch('/api/programs/from-d2-split', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: template.slug }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? `Error ${res.status}`);
      }
      const j = (await res.json()) as { id: string };
      toast.success('Program created. Add exercises next.');
      router.push(`/programs/${j.id}`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not create the program.');
      setCreatingSlug(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {templates.map((template) => (
        <Card key={template.slug}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-semibold">{template.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{template.summary}</p>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {template.days.length} day{template.days.length === 1 ? '' : 's'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <ul className="flex flex-wrap gap-1.5">
              {template.days.map((d, i) => (
                <li key={i}>
                  <Badge variant="outline" className="font-normal">
                    {d.name}
                  </Badge>
                </li>
              ))}
            </ul>
            <div className="flex justify-end">
              <Button
                type="button"
                className="min-h-tap"
                disabled={creatingSlug !== null}
                onClick={() => instantiate(template)}
              >
                {creatingSlug === template.slug ? 'Creating...' : 'Use this split'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
