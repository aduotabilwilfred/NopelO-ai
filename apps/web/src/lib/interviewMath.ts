/** Interview mode: pure rules for choosing the questions and reading the results. No file or database access. */
import type { Level, Status } from "./problemsMath";

/** Two quick questions to settle in, then coding mixed with more questions. */
export const INTERVIEW_ORDER = ["question", "question", "code", "question", "code", "question", "code", "question"] as const;
export const DRILL_TRACK = "debugging-drills";

const CODE_LEVELS: Record<Level, Level[]> = {
  easy: ["easy", "easy", "medium"],
  medium: ["easy", "medium", "hard"],
  hard: ["medium", "hard", "hard"],
};
const RANK: Record<Level, number> = { easy: 0, medium: 1, hard: 2 };

export type InterviewItem = { kind: "code"; track: string; concept: string } | { kind: "question"; track: string; concept: string; question: number };
export type CodeCandidate = { track: string; concept: string; difficulty: Level; status: Status | null };
export type ConceptRef = { track: string; concept: string };

const keyOf = (c: ConceptRef) => `${c.track}/${c.concept}`;

export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** 0 is a problem the learner has never met, then ones they tried, then ones they solved or were asked before. */
function familiarity(c: CodeCandidate, met: ReadonlySet<string>): number {
  if (c.status === "solved" || met.has(keyOf(c))) return 2;
  return c.status === "attempted" ? 1 : 0;
}

/**
 * Three coding problems for the level. New problems come first, then the closest difficulty, then a track not used yet.
 * When drills are in the pool, the middle problem is one of them, because fixing broken code is part of real interviews.
 */
export function pickCode(pool: CodeCandidate[], level: Level, met: ReadonlySet<string>, rng: () => number): CodeCandidate[] {
  const mixed = new Set(pool.map((c) => c.track)).size > 1;
  const drills = mixed ? pool.filter((c) => c.track === DRILL_TRACK) : [];
  const rest = mixed ? pool.filter((c) => c.track !== DRILL_TRACK) : pool;
  const picked: CodeCandidate[] = [];
  CODE_LEVELS[level].forEach((want, slot) => {
    const from = (slot === 1 && drills.length > 0 ? drills : rest).filter((c) => !picked.includes(c));
    const used = new Set(picked.map((c) => c.track));
    const score = (c: CodeCandidate) => familiarity(c, met) * 100 + Math.abs(RANK[c.difficulty] - RANK[want]) * 10 + (used.has(c.track) ? 1 : 0);
    const best = shuffle(from, rng).sort((a, b) => score(a) - score(b))[0];
    if (best) picked.push(best);
  });
  return picked;
}

/** `count` concepts for quick questions, spread over the tracks, never one that is already a coding problem. Concepts not asked before come first. */
export function pickConcepts(pool: ConceptRef[], taken: ReadonlySet<string>, asked: ReadonlySet<string>, count: number, rng: () => number): ConceptRef[] {
  const byTrack = new Map<string, ConceptRef[]>();
  for (const c of shuffle(pool, rng)) {
    if (taken.has(keyOf(c))) continue;
    byTrack.set(c.track, [...(byTrack.get(c.track) ?? []), c]);
  }
  for (const list of byTrack.values()) list.sort((a, b) => Number(asked.has(keyOf(a))) - Number(asked.has(keyOf(b))));
  const queues = shuffle([...byTrack.values()], rng);
  const out: ConceptRef[] = [];
  while (out.length < count && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      const next = q.shift();
      if (next && out.length < count) out.push(next);
    }
  }
  return out;
}

/** A question of the quiz that earlier interviews did not ask, when there is one left. */
export function pickQuestionIndex(total: number, asked: ReadonlySet<number>, rng: () => number): number {
  const all = Array.from({ length: total }, (_, i) => i);
  const fresh = all.filter((i) => !asked.has(i));
  const from = fresh.length > 0 ? fresh : all;
  return from[Math.floor(rng() * from.length)] ?? 0;
}

/** Puts the chosen items in interview order. If one kind runs short, the other fills in. */
export function arrange(code: InterviewItem[], questions: InterviewItem[]): InterviewItem[] {
  const c = [...code];
  const q = [...questions];
  const out: InterviewItem[] = [];
  for (const kind of INTERVIEW_ORDER) {
    const next = (kind === "code" ? c : q).shift();
    if (next) out.push(next);
  }
  return [...out, ...c, ...q];
}

export type Scored = { track: string; correct: boolean };
export type TrackScore = { track: string; right: number; asked: number };

/** Results by track, weakest first. Ties put the track with more questions first, since it says more. */
export function scoreByTrack(items: Scored[]): TrackScore[] {
  const by = new Map<string, TrackScore>();
  for (const i of items) {
    const s = by.get(i.track) ?? { track: i.track, right: 0, asked: 0 };
    s.asked += 1;
    if (i.correct) s.right += 1;
    by.set(i.track, s);
  }
  return [...by.values()].sort((a, b) => a.right / a.asked - b.right / b.asked || b.asked - a.asked || a.track.localeCompare(b.track));
}

/** Tracks to work on: asked at least `min` times over all interviews, and under 70% right. */
export function weakTracks(items: Scored[], min = 3): TrackScore[] {
  return scoreByTrack(items).filter((s) => s.asked >= min && s.right / s.asked < 0.7);
}
