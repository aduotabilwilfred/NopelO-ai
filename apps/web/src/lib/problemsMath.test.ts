import { describe, expect, it } from "vitest";
import { dailyPick, filterProblems, paginate, parseFilters, queryOf, signatureOf, type Problem } from "./problemsMath";

const p = (concept: string, over: Partial<Problem> = {}): Problem => ({
  track: "calculus", trackTitle: "Calculus", concept, title: concept.toUpperCase(), difficulty: "easy", signature: `${concept}(x)`, acceptance: null, status: null, ...over,
});
const all = [p("a"), p("b", { difficulty: "hard", track: "optimisation" }), p("c", { status: "solved" }), p("d", { status: "attempted", difficulty: "medium" })];

describe("parseFilters", () => {
  it("ignores unknown values and clamps the page", () => {
    expect(parseFilters({ track: "nope", level: "x", status: "y", page: "-3" }, ["calculus"])).toEqual({ track: "", level: "", status: "", q: "", page: 1 });
    expect(parseFilters({ track: "calculus", level: "hard", status: "solved", q: " Soft ", page: "2" }, ["calculus"])).toEqual({ track: "calculus", level: "hard", status: "solved", q: "Soft", page: 2 });
  });
});

describe("filterProblems", () => {
  const none = { track: "", level: "" as const, status: "" as const, q: "", page: 1 };
  it("filters by track, level, status and search text", () => {
    expect(filterProblems(all, none)).toHaveLength(4);
    expect(filterProblems(all, { ...none, track: "optimisation" }).map((x) => x.concept)).toEqual(["b"]);
    expect(filterProblems(all, { ...none, level: "medium" }).map((x) => x.concept)).toEqual(["d"]);
    expect(filterProblems(all, { ...none, status: "solved" }).map((x) => x.concept)).toEqual(["c"]);
    expect(filterProblems(all, { ...none, q: "C(X" }).map((x) => x.concept)).toEqual(["c"]);
  });
});

describe("paginate", () => {
  it("clamps the page into range", () => {
    expect(paginate([1, 2, 3, 4, 5], 9, 2)).toEqual({ rows: [5], page: 3, pages: 3 });
    expect(paginate([], 1, 2)).toEqual({ rows: [], page: 1, pages: 1 });
  });
});

describe("dailyPick and capstones", () => {
  it("never suggests a capstone step", () => {
    const items = [{ id: 1, capstone: true }, { id: 2, capstone: false }, { id: 3, capstone: true }];
    for (let d = 1; d < 9; d++) expect(dailyPick(items, new Date(Date.UTC(2026, 0, d)))?.id).toBe(2);
  });
});

describe("dailyPick", () => {
  it("is stable within a day and moves on the next", () => {
    const list = ["a", "b", "c"];
    const d1 = dailyPick(list, new Date("2026-12-11T01:00:00Z"));
    expect(dailyPick(list, new Date("2026-12-11T23:00:00Z"))).toBe(d1);
    expect(dailyPick(list, new Date("2026-12-12T01:00:00Z"))).not.toBe(d1);
    expect(dailyPick([], new Date())).toBeNull();
  });
});

describe("signatureOf and queryOf", () => {
  it("reads the first def and builds a clean query string", () => {
    expect(signatureOf("import numpy as np\n\n\ndef softmax(z,\n  axis=-1):\n    pass")).toBe("softmax(z, axis=-1)");
    expect(signatureOf("x = 1")).toBe("");
    expect(signatureOf("def softmax(z, axis=-1):\n    pass")).toBe("softmax(z, axis=-1)");
    expect(queryOf({ track: "calculus", page: 1 })).toBe("?track=calculus");
    expect(queryOf({})).toBe("");
    expect(queryOf({ q: "a b", page: 3 })).toBe("?q=a+b&page=3");
  });
});
