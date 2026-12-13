"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { gradeAssessment, type AssessmentAnswer } from "@/lib/assessmentGrading";
import { recordAssessment } from "@/lib/assessmentRecord";
import { loadAssessment } from "@/lib/content";
import { isGoal, placementOutcome } from "@/lib/placementMath";

async function userId() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  return session.user.id;
}

export async function saveGoalAction(formData: FormData) {
  const id = await userId();
  const goal = String(formData.get("goal") ?? "");
  if (isGoal(goal)) await getDb().update(users).set({ goal }).where(eq(users.id, id));
  redirect("/onboarding/placement");
}

/** Leaves setup at any point. Nothing is lost: the goal and placement can be set later. */
export async function skipSetupAction() {
  const id = await userId();
  await getDb().update(users).set({ onboardingDoneAt: new Date() }).where(eq(users.id, id));
  redirect("/dashboard");
}

export async function finishPlacementAction(answers: AssessmentAnswer[]) {
  const id = await userId();
  const spec = await loadAssessment("placement");
  if (!spec || !Array.isArray(answers) || answers.length !== spec.questions.length) redirect("/onboarding/placement");
  const clean = answers.map((a) => (typeof a === "number" && Number.isInteger(a) && a >= 0 && a < 50 ? a : null));
  const verdict = gradeAssessment(spec, clean);
  await recordAssessment(id, spec.id, verdict);
  const outcome = placementOutcome(verdict.questions.map((q) => ({ track: q.track, correct: q.correct })));
  await getDb()
    .update(users)
    .set({ startTrack: outcome.startTrack, placementScore: outcome.known, onboardingDoneAt: new Date() })
    .where(eq(users.id, id));
  redirect("/onboarding/result");
}
