import { describe, expect, it } from "vitest";
import { arrange, DRILL_TRACK, pickCode, pickConcepts, pickQuestionIndex, scoreByTrack, weakTracks, type CodeCandidate, type InterviewItem } from "./interviewMath";
import type { Level, Status } from "./problemsMath";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const p = (track: string, concept: string, difficulty: Level, status: Status = "todo"): CodeCandidate => ({ track, concept, difficulty, status });
const none = new Set<string>();

describe("pickCode", () => {
  const pool = [...["easy", "medium", "hard"].flatMap((d) => [1, 2, 3].flatMap((n) => ["a", "b"].map((t) => p(t, `${d}-${n}`, d as Level)))), p(DRILL_TRACK, "d1", "easy"), p(DRILL_TRACK, "d2", "medium")];
  it("follows the level, with a drill in the middle", () => {
    for (let s = 1; s < 30; s++) {
      const got = pickCode(pool, "medium", none, seeded(s));
      expect(got.map((c) => c.difficulty)).toEqual(["easy", "medium", "hard"]);
      expect(got.map((c) => c.track === DRILL_TRACK)).toEqual([false, true, false]);
      expect(got[0].track).not.toBe(got[2].track);
    }
  });
  it("prefers a new problem over the right difficulty", () => {
    const got = pickCode([p("a", "solved-hard", "hard", "solved"), p("a", "new-easy", "easy"), p("a", "tried", "hard", "attempted")], "hard", none, seeded(1));
    expect(got.map((c) => c.concept)).toEqual(["new-easy", "tried", "solved-hard"]);
  });
  it("puts problems from earlier interviews last", () => {
    expect(pickCode([p("a", "x", "easy"), p("a", "y", "hard")], "easy", new Set(["a/x"]), seeded(1))[0].concept).toBe("y");
  });
  it("never repeats a problem and copes with a small pool", () => {
    expect(pickCode([p("a", "x", "easy")], "easy", none, seeded(1))).toHaveLength(1);
    expect(pickCode([], "easy", none, seeded(1))).toEqual([]);
  });
  it("uses drills like any track when they are the whole focus", () => {
    expect(pickCode([1, 2, 3, 4].map((n) => p(DRILL_TRACK, `d${n}`, "easy")), "easy", none, seeded(2))).toHaveLength(3);
  });
});

describe("pickConcepts", () => {
  const pool = ["a", "b", "c"].flatMap((track) => [1, 2, 3].map((n) => ({ track, concept: `c${n}` })));
  it("spreads over the tracks and skips the coding problems", () => {
    for (let s = 1; s < 20; s++) {
      const got = pickConcepts(pool, new Set(["a/c1"]), none, 5, seeded(s));
      expect(new Set(got.map((c) => `${c.track}/${c.concept}`)).size).toBe(5);
      expect(got.some((c) => c.track === "a" && c.concept === "c1")).toBe(false);
      expect(new Set(got.slice(0, 3).map((c) => c.track)).size).toBe(3);
    }
  });
  it("asks about new concepts first", () => {
    expect(pickConcepts(pool.slice(0, 3), none, new Set(["a/c1", "a/c2"]), 1, seeded(3))[0].concept).toBe("c3");
  });
  it("returns what there is when the pool is small", () => expect(pickConcepts(pool.slice(0, 2), none, none, 5, seeded(1))).toHaveLength(2));
});

describe("pickQuestionIndex", () => {
  it("avoids questions asked before, until none are left", () => {
    for (let s = 1; s < 20; s++) expect(pickQuestionIndex(3, new Set([0, 2]), seeded(s))).toBe(1);
    expect(pickQuestionIndex(2, new Set([0, 1]), seeded(1))).toBeLessThan(2);
  });
});

describe("arrange", () => {
  const code = (n: number): InterviewItem => ({ kind: "code", track: "t", concept: `k${n}` });
  const quick = (n: number): InterviewItem => ({ kind: "question", track: "t", concept: `q${n}`, question: 0 });
  it("starts with two questions and mixes the rest", () => {
    expect(arrange([1, 2, 3].map(code), [1, 2, 3, 4, 5].map(quick)).map((i) => i.kind[0]).join("")).toBe("qqcqcqcq");
  });
  it("keeps everything when one kind is short", () => expect(arrange([1, 2, 3].map(code), [quick(1)])).toHaveLength(4));
});

describe("scores", () => {
  const items = [
    { track: "a", correct: true }, { track: "a", correct: false }, { track: "a", correct: false },
    { track: "b", correct: true }, { track: "b", correct: true }, { track: "b", correct: true },
    { track: "c", correct: false },
  ];
  it("lists the weakest first", () => expect(scoreByTrack(items).map((s) => s.track)).toEqual(["c", "a", "b"]));
  it("needs enough answers before calling a track weak", () => expect(weakTracks(items)).toEqual([{ track: "a", right: 1, asked: 3 }]));
});
