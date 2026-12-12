import { describe, expect, it } from "vitest";
import { acceptanceRate, pluralise, xpFor } from "./progressMath";

describe("progress maths", () => {
  it("awards more XP for harder concepts and never rewards speed", () => {
    expect(xpFor("easy")).toBe(10);
    expect(xpFor("medium")).toBe(20);
    expect(xpFor("hard")).toBe(30);
    expect(xpFor(null)).toBe(10);
  });

  it("computes a whole-number acceptance rate, and none before any submission", () => {
    expect(acceptanceRate(0, 0)).toBeNull();
    expect(acceptanceRate(1, 3)).toBe(33);
    expect(acceptanceRate(3, 3)).toBe(100);
    expect(acceptanceRate(0, 4)).toBe(0);
  });

  it("pluralises", () => {
    expect(pluralise(1, "concept", "concepts")).toBe("1 concept");
    expect(pluralise(0, "concept", "concepts")).toBe("0 concepts");
  });
});
