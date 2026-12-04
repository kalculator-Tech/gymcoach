import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { handleApiError, parseJsonBody, requireApiUserId } from '@/lib/api';
import { d2SplitSelectionSchema } from '@/lib/schemas/d2-split';
import { getD2SplitTemplateBySlug } from '@/lib/programs/d2-split-templates';
import { buildProgramFromGenerated } from '@/lib/program-generation';

// D2 Coach personal layer (Phase 2): materializes a week-structure template
// (day names and, where set, a weekday) into a real Program with empty
// Workouts - no exercises - through the same persistence helper the AI
// generator and the built-in templates use. Becomes the active program,
// same as picking a built-in template.
export async function POST(req: Request) {
  try {
    const userId = await requireApiUserId();
    const { slug } = await parseJsonBody(req, d2SplitSelectionSchema);
    const template = getD2SplitTemplateBySlug(slug);
    if (!template) {
      return NextResponse.json({ error: 'Unknown split template.' }, { status: 400 });
    }

    const programId = await buildProgramFromGenerated(userId, {
      name: template.name,
      description: template.summary,
      phase: 'Hypertrophy',
      workouts: template.days.map((d) => ({
        name: d.name,
        dayOfWeek: d.dayOfWeek,
        exercises: [],
      })),
    });

    await db.$transaction([
      db.program.updateMany({
        where: { userId, isActive: true, id: { not: programId } },
        data: { isActive: false },
      }),
      db.program.update({ where: { id: programId }, data: { isActive: true } }),
    ]);

    return NextResponse.json({ id: programId }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
