import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { editorialPeeks, interviewAnswers, interviews } from "@/db/schema";
import { getAccess } from "./billing";
import { loadCatalog, loadCodeItem, loadQuiz, type CatalogTrack } from "./content";
import { publicQuiz, type PublicQuestion } from "./exercisePublic";
import { arrange, pickCode, pickConcepts, pickQuestionIndex, scoreByTrack, weakTracks, type InterviewItem, type TrackScore } from "./interviewMath";
import { isProTrackOrder } from "./plans";
import { loadProblems } from "./problems";
import type { Level } from "./problemsMath";
import { getProgress } from "./progress";
import { recordReview } from "./review";

type Row = typeof interviews.$inferSelect;
type AnswerRow = typeof interviewAnswers.$inferSelect;

/** Tracks a learner can be interviewed on: open to them, and not a capstone. */
async function openTracks(userId: string): Promise<CatalogTrack[]> {
  const [catalog, access] = await Promise.all([loadCatalog(), getAccess(userId)]);
  return catalog.filter((t) => t.kind !== "capstone" && t.modules.length > 0 && (access.pro || !isProTrackOrder(t.order)));
}

const startedIn = (tracks: CatalogTrack[], solved: Set<string>) => tracks.filter((t) => [...solved].some((k) => k.startsWith(`${t.id}/`)));

export type InterviewHome = {
  openId: string | null;
  tracks: { id: string; title: string }[];
  /** How many of those tracks have a solved concept. With none, "tracks I have started" is not offered. */
  started: number;
  past: { id: string; when: Date; focus: string; level: string; right: number; total: number }[];
  weak: (TrackScore & { title: string })[];
};

export async function interviewHome(userId: string): Promise<InterviewHome> {
  const [tracks, progress, rows] = await Promise.all([openTracks(userId), getProgress(userId), allInterviews(userId)]);
  const titles = new Map((await loadCatalog()).map((t) => [t.id, t.title]));
  const done = rows.filter((r) => r.row.status === "done");
  return {
    openId: rows.find((r) => r.row.status === "open")?.row.id ?? null,
    tracks: tracks.map((t) => ({ id: t.id, title: t.title })),
    started: startedIn(tracks, progress.solved).length,
    past: done.filter((d) => d.answers.length > 0).map(({ row, answers }) => ({ id: row.id, when: row.finishedAt ?? row.startedAt, focus: focusLabel(row.focus, titles), level: row.level, right: answers.filter((a) => a.correct).length, total: row.items.length })),
    weak: weakTracks(done.flatMap(({ row, answers }) => answers.map((a) => ({ track: row.items[a.position].track, correct: a.correct })))).map((s) => ({ ...s, title: titles.get(s.track) ?? s.track })),
  };
}

export function focusLabel(focus: string, titles: Map<string, string>): string {
  if (focus === "started") return "Tracks you started";
  if (focus === "all") return "Every open track";
  return titles.get(focus) ?? focus;
}

async function allInterviews(userId: string): Promise<{ row: Row; answers: AnswerRow[] }[]> {
  const db = getDb();
  const rows = await db.select().from(interviews).where(eq(interviews.userId, userId)).orderBy(desc(interviews.startedAt));
  if (rows.length === 0) return [];
  const answers = await db.select().from(interviewAnswers).where(inArray(interviewAnswers.interviewId, rows.map((r) => r.id)));
  return rows.map((row) => ({ row, answers: answers.filter((a) => a.interviewId === row.id) }));
}

/** Makes a new interview, or returns the one that is still open. Null when the focus is not open to this learner. */
export async function startInterview(userId: string, focus: string, level: Level, rng: () => number = Math.random): Promise<string | null> {
  const db = getDb();
  const history = await allInterviews(userId);
  const open = history.find((h) => h.row.status === "open");
  if (open) return open.row.id;

  const [tracks, problems, peeks] = await Promise.all([
    openTracks(userId),
    loadProblems(userId),
    db.select({ track: editorialPeeks.track, concept: editorialPeeks.concept }).from(editorialPeeks).where(eq(editorialPeeks.userId, userId)),
  ]);
  const solved = new Set(problems.filter((p) => p.status === "solved").map((p) => `${p.track}/${p.concept}`));
  const chosen = focus === "all" ? tracks : focus === "started" ? startedIn(tracks, solved) : tracks.filter((t) => t.id === focus);
  if (chosen.length === 0) return null;
  const inFocus = new Set(chosen.map((t) => t.id));

  // Only what was on screen counts as seen: ending early does not use up the rest.
  const past = history.flatMap((h) => h.row.items.slice(0, h.answers.length + 1));
  // A problem whose editorial was opened is not new either.
  const met = new Set([...past.filter((i) => i.kind === "code"), ...peeks].map((i) => `${i.track}/${i.concept}`));
  const code = pickCode(problems.filter((p) => inFocus.has(p.track)), level, met, rng);

  const asked = new Map<string, Set<number>>();
  for (const i of past) if (i.kind === "question") asked.set(`${i.track}/${i.concept}`, (asked.get(`${i.track}/${i.concept}`) ?? new Set()).add(i.question));
  const pool = chosen.flatMap((t) => t.modules.flatMap((m) => m.concepts.filter((c) => c.steps.includes("quiz")).map((c) => ({ track: t.id, concept: c.id }))));
  const concepts = pickConcepts(pool, new Set(code.map((c) => `${c.track}/${c.concept}`)), new Set(asked.keys()), 5, rng);
  const questions: InterviewItem[] = [];
  for (const c of concepts) {
    const quiz = await loadQuiz(c.track, c.concept);
    if (quiz) questions.push({ kind: "question", ...c, question: pickQuestionIndex(quiz.questions.length, asked.get(`${c.track}/${c.concept}`) ?? new Set(), rng) });
  }
  const items = arrange(code.map((c) => ({ kind: "code", track: c.track, concept: c.concept })), questions);
  if (items.length === 0) return null;
  const [row] = await db.insert(interviews).values({ userId, focus, level, items }).onConflictDoNothing().returning({ id: interviews.id });
  if (row) return row.id;
  // Two clicks at once: the other one made it.
  const [other] = await db.select({ id: interviews.id }).from(interviews).where(and(eq(interviews.userId, userId), eq(interviews.status, "open")));
  return other?.id ?? null;
}

export async function getInterview(userId: string, id: string): Promise<{ row: Row; answers: AnswerRow[] } | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = getDb();
  const [row] = await db.select().from(interviews).where(and(eq(interviews.id, id), eq(interviews.userId, userId)));
  if (!row) return null;
  return { row, answers: await db.select().from(interviewAnswers).where(eq(interviewAnswers.interviewId, id)).orderBy(asc(interviewAnswers.position)) };
}

export type RoomItem =
  | { kind: "question"; prompt: PublicQuestion }
  | { kind: "code"; title: string; statement: string; starter: string; sampleTests: string };

/** What the browser needs for one item: no answers, no hidden tests, and for a question not even which concept it is from. */
export async function roomItem(item: InterviewItem): Promise<RoomItem | null> {
  if (item.kind === "question") {
    const prompt = (await loadQuiz(item.track, item.concept).then((q) => q && publicQuiz(q)))?.questions[item.question];
    return prompt ? { kind: "question", prompt } : null;
  }
  const c = await loadCodeItem(item.track, item.concept);
  return c && { kind: "code", title: c.concept.title, statement: c.statement, starter: c.starter, sampleTests: c.sampleTests };
}

export type NewAnswer = Pick<AnswerRow, "answer" | "correct"> & Partial<Pick<AnswerRow, "passed" | "total" | "failed">>;

/** Stores an answer once. False when that item already has one. */
export async function saveAnswer(interviewId: string, position: number, a: NewAnswer): Promise<boolean> {
  const rows = await getDb().insert(interviewAnswers).values({ interviewId, position, ...a }).onConflictDoNothing().returning({ p: interviewAnswers.position });
  return rows.length > 0;
}

/** Closes the interview. Solved concepts that were missed go back to the start of spaced review, so they come back tomorrow. */
export async function finishInterview(userId: string, id: string): Promise<void> {
  const [row] = await getDb().update(interviews).set({ status: "done", finishedAt: new Date() }).where(and(eq(interviews.id, id), eq(interviews.userId, userId), eq(interviews.status, "open"))).returning();
  if (!row) return;
  const [full, progress] = await Promise.all([getInterview(userId, id), getProgress(userId)]);
  for (const a of full?.answers ?? []) {
    const item = row.items[a.position];
    if (!a.correct && item.kind === "question" && progress.solved.has(`${item.track}/${item.concept}`)) await recordReview(userId, item.track, item.concept, false);
  }
}

export type ReportItem = {
  kind: "code" | "question";
  title: string;
  trackTitle: string;
  /** Where to study it, and where to try it again. */
  explainHref: string;
  retryHref: string;
  outcome: "right" | "wrong" | "skipped" | "not_reached";
  /** Code only. */
  tests: { passed: number; total: number; failed: { name: string; message: string | null }[] } | null;
  prompt: string | null;
  yourAnswer: string | null;
  /** Shown for a question that was missed or skipped. */
  rightAnswer: { label: string; text: string } | null;
  explanation: string | null;
};
export type Report = { items: ReportItem[]; code: { right: number; total: number }; questions: { right: number; total: number }; tracks: (TrackScore & { title: string })[] };

export async function interviewReport(row: Row, answers: AnswerRow[]): Promise<Report> {
  const catalog = await loadCatalog();
  const track = new Map(catalog.map((t) => [t.id, t]));
  const items: ReportItem[] = [];
  for (const [i, item] of row.items.entries()) {
    const a = answers.find((x) => x.position === i);
    const t = track.get(item.track);
    const concept = t?.modules.flatMap((m) => m.concepts).find((c) => c.id === item.concept);
    const q = item.kind === "question" ? (await loadQuiz(item.track, item.concept))?.questions[item.question] : undefined;
    const base = `/learn/${item.track}/${item.concept}`;
    const n = a?.answer != null && q && q.type !== "numeric" ? Number(a.answer) : null;
    items.push({
      kind: item.kind,
      title: concept?.title ?? item.concept,
      trackTitle: t?.title ?? item.track,
      explainHref: concept?.steps.includes("explainer") ? `${base}/explain` : base,
      retryHref: item.kind === "code" ? base : `${base}/quiz`,
      outcome: !a ? "not_reached" : a.correct ? "right" : a.answer === null ? "skipped" : "wrong",
      tests: item.kind === "code" && a?.total ? { passed: a.passed ?? 0, total: a.total, failed: a.failed ?? [] } : null,
      prompt: q?.prompt ?? null,
      yourAnswer: a?.answer == null || !q ? null : q.type === "mc" ? (q.options[n!] ?? null) : q.type === "bug" ? (q.lines[n!]?.trim() ?? null) : a.answer,
      rightAnswer: !q || !a || a.correct ? null : q.type === "bug" ? { label: "Faulty line", text: q.lines[q.answer].trim() } : { label: "Right answer", text: q.type === "mc" ? q.options[q.answer] : String(q.answer) },
      explanation: q ? (a?.correct ? q.explain_right : q.explain_wrong) : null,
    });
  }
  const count = (kind: string) => ({ right: items.filter((i) => i.kind === kind && i.outcome === "right").length, total: items.filter((i) => i.kind === kind).length });
  // Items that were never reached say nothing about a track, so they are left out here.
  const tracks = scoreByTrack(answers.map((a) => ({ track: row.items[a.position].track, correct: a.correct }))).map((s) => ({ ...s, title: track.get(s.track)?.title ?? s.track }));
  return { items, code: count("code"), questions: count("question"), tracks };
}
