import { describe, expect, it } from "vitest";
import { bernoulliLikelihood, binomPmf, normalCdf, normalPdf } from "./distMath";

describe("distribution figure maths", () => {
  it("binomial pmf of 2 heads in 4 fair flips is 0.375", () => {
    expect(binomPmf(4, 2, 0.5)).toBeCloseTo(0.375, 12);
  });
  it("binomial probabilities add up to 1, and handle the edge cases", () => {
    const total = Array.from({ length: 21 }, (_, k) => binomPmf(20, k, 0.3)).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1, 12);
    expect(binomPmf(5, 0, 0)).toBe(1);
    expect(binomPmf(5, 5, 1)).toBe(1);
    expect(binomPmf(5, 7, 0.5)).toBe(0);
    expect(binomPmf(1000, 500, 0.5)).toBeCloseTo(0.0252250181783608, 10);
  });
  it("normal pdf peaks at 0.3989 and scales with sigma", () => {
    expect(normalPdf(0, 0, 1)).toBeCloseTo(0.3989422804014327, 12);
    expect(normalPdf(2, 2, 3)).toBeCloseTo(0.3989422804014327 / 3, 12);
  });
  it("normal cdf gives the 68-95 rule", () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1) - normalCdf(-1)).toBeCloseTo(0.6826894921, 6);
    expect(normalCdf(2) - normalCdf(-2)).toBeCloseTo(0.9544997361, 6);
    expect(normalCdf(130, 100, 15)).toBeCloseTo(normalCdf(2), 12);
  });
  it("the coin likelihood peaks at heads / n", () => {
    const best = [...Array(101).keys()].map((i) => i / 100).reduce((a, b) => (bernoulliLikelihood(b, 7, 10) > bernoulliLikelihood(a, 7, 10) ? b : a));
    expect(best).toBeCloseTo(0.7, 12);
  });
});
