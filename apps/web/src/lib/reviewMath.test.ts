import { describe, expect, it } from "vitest";
import { applyAnswer, dayKey, dueCount, firstDue, pickQuestion, REVIEW_SESSION_SIZE, selectDue } from "./reviewMath";

const T0 = new Date("2026-03-01T10:00:00Z");
const days = (n: number) => new Date(T0.getTime() + n * 86_400_000);

describe("spaced review schedule", () => {
  it("a concept enters review one day after it was first solved", () => {
    expect(firstDue(T0).getTime()).toBe(days(1).getTime());
  });

  it("a correct answer waits longer each time", () => {
    const waits: number[] = [];
    let step = 0;
    for (let i = 0; i < 6; i++) {
      const u = applyAnswer(step, true, T0);
      waits.push((u.nextDue.getTime() - T0.getTime()) / 86_400_000);
      step = u.step;
    }
    expect(waits).toEqual([3, 7, 21, 60, 60, 60]);
  });

  it("the step stops growing at the top", () => {
    expect(applyAnswer(5, true, T0).step).toBe(5);
    expect(applyAnswer(9, true, T0).step).toBe(5);
  });

  it("a wrong answer goes back to the start and returns in one day", () => {
    const u = applyAnswer(4, false, T0);
    expect(u.step).toBe(0);
    expect(u.nextDue.getTime()).toBe(days(1).getTime());
  });
});

describe("choosing what to review", () => {
  const c = (concept: string, due: number) => ({ track: "t", concept, dueAt: days(due) });

  it("only includes concepts that are due, most overdue first", () => {
    const out = selectDue([c("a", -1), c("b", -5), c("c", 2), c("d", 0)], T0);
    expect(out.map((x) => x.concept)).toEqual(["b", "a", "d"]);
  });

  it("caps a session but still counts everything that is due", () => {
    const many = Array.from({ length: 20 }, (_, i) => c(`c${String(i).padStart(2, "0")}`, -i));
    expect(selectDue(many, T0)).toHaveLength(REVIEW_SESSION_SIZE);
    expect(dueCount(many, T0)).toBe(20);
  });

  it("breaks ties by name so the order is stable", () => {
    expect(selectDue([c("b", -1), c("a", -1)], T0).map((x) => x.concept)).toEqual(["a", "b"]);
  });

  it("returns nothing when nothing is due", () => {
    expect(selectDue([c("a", 3)], T0)).toEqual([]);
  });
});

describe("picking a question", () => {
  it("is the same for the same concept and day, and always in range", () => {
    const a = pickQuestion("t", "c", "2026-03-01", 4);
    expect(pickQuestion("t", "c", "2026-03-01", 4)).toBe(a);
    for (let i = 0; i < 50; i++) {
      const q = pickQuestion("t", "c", `2026-03-${String(i % 28 + 1).padStart(2, "0")}`, 4);
      expect(q).toBeGreaterThanOrEqual(0);
      expect(q).toBeLessThan(4);
    }
  });

  it("varies from day to day", () => {
    const seen = new Set(Array.from({ length: 30 }, (_, i) => pickQuestion("t", "c", `2026-04-${String(i + 1).padStart(2, "0")}`, 4)));
    expect(seen.size).toBeGreaterThan(1);
  });

  it("handles a quiz with no questions", () => {
    expect(pickQuestion("t", "c", "d", 0)).toBe(0);
  });

  it("formats the day as a date", () => {
    expect(dayKey(T0)).toBe("2026-03-01");
  });
});
