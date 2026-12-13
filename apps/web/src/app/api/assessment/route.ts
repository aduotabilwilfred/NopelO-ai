import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { gradeAssessment } from "@/lib/assessmentGrading";
import { recordAssessment } from "@/lib/assessmentRecord";
import { loadAssessment } from "@/lib/content";

/** Grades a whole mock assessment at once, so no answer reaches the browser before the learner submits. Signed-in learners also get credit: full marks on a concept counts as its quiz step and earns a little XP, once. */
const bodySchema = z.object({
  id: slugSchema,
  answers: z.array(z.union([z.number().int().min(0).max(50), z.string().max(40), z.null()])).min(1).max(30),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const spec = await loadAssessment(parsed.data.id);
  if (!spec) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (parsed.data.answers.length !== spec.questions.length) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const verdict = gradeAssessment(spec, parsed.data.answers);
  const session = await auth();
  if (!session) return NextResponse.json({ ...verdict, recorded: null });
  const recorded = await recordAssessment(session.user.id, spec.id, verdict);
  return NextResponse.json({ ...verdict, recorded });
}
