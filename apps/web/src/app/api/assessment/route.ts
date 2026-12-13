import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { gradeAssessment } from "@/lib/assessmentGrading";
import { loadAssessment } from "@/lib/content";

/** Grades a whole mock assessment at once, so no answer reaches the browser before the learner submits. Nothing is recorded. */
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
  return NextResponse.json(gradeAssessment(spec, parsed.data.answers));
}
