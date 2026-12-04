import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { requireSession } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { D2SplitPicker } from '@/components/programs/d2-split-picker';
import { d2SplitTemplates } from '@/lib/programs/d2-split-templates';

export default async function D2SplitProgramPage() {
  await requireSession();

  return (
    <main className="flex-1 px-4 py-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <Button asChild variant="ghost" size="sm" className="self-start">
          <Link href="/programs/new">
            <ChevronLeft className="size-4" />
            <span className="ml-1">Back</span>
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">D2 split templates</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Layout only - no exercises yet. Pick one, then add exercises and sets.
          </p>
        </div>
        <D2SplitPicker templates={d2SplitTemplates} />
      </div>
    </main>
  );
}
