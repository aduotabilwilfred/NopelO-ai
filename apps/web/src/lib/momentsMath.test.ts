import { describe, expect, it } from "vitest";
import { buildMoment, streakMilestone, type MomentCatalog, type Snapshot } from "./momentsMath";

const cat: MomentCatalog = [
  { id: "t1", title: "T1", concepts: [{ id: "a", title: "A", prerequisites: [] }, { id: "b", title: "B", prerequisites: ["a"] }, { id: "c", title: "C", prerequisites: ["a", "b"] }] },
  { id: "t2", title: "T2", concepts: [{ id: "x", title: "X", prerequisites: [] }] },
];
const snap = (m: Record<string, number>, xp = 0, streak = 1): Snapshot => ({ mastery: new Map(Object.entries(m)), xp, streak });

describe("streakMilestone", () => {
  it("fires once when a milestone is crossed", () => {
    expect(streakMilestone(2, 3)).toBe(3);
    expect(streakMilestone(6, 7)).toBe(7);
    expect(streakMilestone(7, 7)).toBeNull();
    expect(streakMilestone(4, 5)).toBeNull();
    expect(streakMilestone(5, 2)).toBeNull();
  });
});

describe("buildMoment", () => {
  it("is null when nothing changed", () => {
    expect(buildMoment(snap({ "t1/a": 50 }), snap({ "t1/a": 50 }), "t1", "a", cat)).toBeNull();
  });
  it("reports mastery and xp gains", () => {
    const m = buildMoment(snap({ "t1/a": 40 }), snap({ "t1/a": 80 }, 20), "t1", "a", cat)!;
    expect([m.from, m.to, m.xp, m.mastered]).toEqual([40, 80, 20, false]);
  });
  it("marks mastered and lists only fully unlocked concepts", () => {
    const m = buildMoment(snap({ "t1/a": 80 }), snap({ "t1/a": 100 }), "t1", "a", cat)!;
    expect(m.mastered).toBe(true);
    expect(m.unlocked).toEqual(["B"]); // C also needs B
    expect(m.nextConcept?.id).toBe("b");
  });
  it("detects a completed track and the next one", () => {
    const m = buildMoment(snap({ "t1/a": 100, "t1/b": 100, "t1/c": 90 }), snap({ "t1/a": 100, "t1/b": 100, "t1/c": 100 }), "t1", "c", cat)!;
    expect(m.trackComplete).toEqual({ id: "t1", title: "T1", concepts: 3, next: { id: "t2", title: "T2" } });
  });
  it("reports a streak milestone even with no mastery change", () => {
    const m = buildMoment(snap({ "t1/a": 50 }, 0, 6), snap({ "t1/a": 50 }, 0, 7), "t1", "a", cat)!;
    expect(m.streak).toBe(7);
  });
});
