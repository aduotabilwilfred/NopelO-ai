import { describe, expect, it } from "vitest";
import { descend, diverged, stepOnce } from "./descentMath";

describe("descent figure maths", () => {
  it("one step on the bowl multiplies x by 1 − 2·lr", () => {
    expect(stepOnce("bowl", 2, 0.1)).toBeCloseTo(1.6, 12);
    expect(stepOnce("bowl", 2, 0.5)).toBeCloseTo(0, 12);
  });
  it("a small rate converges, lr = 1 bounces forever, a big rate diverges", () => {
    expect(Math.abs(descend("bowl", 3, 0.1, 50).at(-1)!)).toBeLessThan(0.001);
    expect(descend("bowl", 3, 1, 5)).toEqual([3, -3, 3, -3, 3, -3]);
    expect(diverged("bowl", descend("bowl", 3, 1.2, 60).at(-1)!)).toBe(true);
  });
  it("the bumpy curve has two valleys: the start decides which one you reach", () => {
    expect(descend("bumpy", -2, 0.05, 200).at(-1)!).toBeLessThan(-1);
    expect(descend("bumpy", 2, 0.05, 200).at(-1)!).toBeGreaterThan(1);
  });
  it("stops early rather than overflowing", () => {
    expect(descend("bowl", 3, 50, 1000).length).toBeLessThan(20);
  });
});
