import { describe, expect, it } from "vitest";
import { bayesCounts, draw, mulberry32, posteriorFromCounts, runningMeans } from "./probMath";

describe("probability figure maths", () => {
  it("splits 1000 people for a rare condition and a decent test", () => {
    const c = bayesCounts(1000, 0.01, 0.95, 0.05);
    expect(c).toEqual({ sick: 10, truePos: 10, falseNeg: 0, falsePos: 50, trueNeg: 940 });
  });
  it("most positives are false alarms when the condition is rare", () => {
    const p = posteriorFromCounts(bayesCounts(1000, 0.01, 0.95, 0.05))!;
    expect(p).toBeGreaterThan(0.1);
    expect(p).toBeLessThan(0.2);
  });
  it("is null when nobody tests positive", () => {
    expect(posteriorFromCounts(bayesCounts(1000, 0, 0.9, 0))).toBeNull();
  });
  it("the seeded generator repeats and stays in [0, 1)", () => {
    const a = mulberry32(7), b = mulberry32(7);
    const xs = Array.from({ length: 50 }, () => a());
    expect(xs).toEqual(Array.from({ length: 50 }, () => b()));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
  });
  it("dice land on 1 to 6 and a long run averages near 3.5", () => {
    const r = mulberry32(3);
    const rolls = Array.from({ length: 20000 }, () => draw("die", r));
    expect(new Set(rolls)).toEqual(new Set([1, 2, 3, 4, 5, 6]));
    expect(runningMeans(rolls).at(-1)!).toBeGreaterThan(3.4);
    expect(runningMeans(rolls).at(-1)!).toBeLessThan(3.6);
  });
  it("running means of 1, 2, 3, 4", () => {
    expect(runningMeans([1, 2, 3, 4])).toEqual([1, 1.5, 2, 2.5]);
  });
});
