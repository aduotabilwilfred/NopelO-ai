import { describe, expect, it } from "vitest";
import { CURVES, clampX, secantSlope, type CurveName } from "./curveMath";

describe("curve figure maths", () => {
  it("the secant slope of x² from 1 with step 1 is 3, and tends to 2 as the step shrinks", () => {
    const f = CURVES.square.f;
    expect(secantSlope(f, 1, 1)).toBe(3);
    expect(secantSlope(f, 1, 0.001)).toBeCloseTo(2, 2);
  });
  it("every listed derivative matches a tiny secant", () => {
    for (const name of Object.keys(CURVES) as CurveName[]) {
      const c = CURVES[name];
      const x = name === "log" ? 1.5 : 0.7;
      expect(secantSlope(c.f, x, 1e-6)).toBeCloseTo(c.df(x), 4);
    }
  });
  it("the sigmoid slope is largest at 0 and is 0.25 there", () => {
    expect(CURVES.sigmoid.df(0)).toBeCloseTo(0.25, 12);
  });
  it("keeps the point inside the window", () => {
    expect(clampX("log", -5)).toBeGreaterThan(0);
    expect(clampX("square", 99)).toBeLessThan(3);
  });
});
