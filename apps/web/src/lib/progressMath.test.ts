import { describe, expect, it } from "vitest";
import { acceptanceRate, averageMastery, conceptMastery, constraintsOf, hintLevelsOpen, humaniseMistake, pluralise, xpFor } from "./progressMath";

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

describe("mastery", () => {
  it("is 0 with nothing done and 100 with everything done", () => {
    const steps = ["explainer", "by_hand", "code", "quiz"] as const;
    expect(conceptMastery([...steps], {})).toBe(0);
    expect(conceptMastery([...steps], { explainer: true, by_hand: true, code: true, quiz: true })).toBe(100);
  });
  it("weights code most", () => {
    const steps = ["explainer", "by_hand", "code", "quiz"] as const; // 10 + 20 + 40 + 20 = 90
    expect(conceptMastery([...steps], { code: true })).toBe(44);
    expect(conceptMastery([...steps], { explainer: true, quiz: true })).toBe(33);
  });
  it("does not mark down for a step the concept lacks", () => {
    expect(conceptMastery(["code", "quiz"], { code: true, quiz: true })).toBe(100);
  });
  it("ignores done steps that the concept does not have", () => {
    expect(conceptMastery(["code"], { code: false, shape: true })).toBe(0);
  });
  it("averages", () => {
    expect(averageMastery([])).toBe(0);
    expect(averageMastery([100, 0, 50])).toBe(50);
  });
});

describe("hints", () => {
  it("opens levels by failed attempts", () => {
    expect([0, 1, 2, 5].map(hintLevelsOpen)).toEqual([1, 2, 3, 3]);
  });
  it("humanises file stems", () => {
    expect(humaniseMistake("forgets_the_biases")).toBe("Forgets the biases");
    expect(humaniseMistake("no-validation")).toBe("No validation");
  });
  it("reads the constraints section only", () => {
    const md = "Intro\n\n## Constraints\n\n- `T` must be positive.\n- Return a new array.\n\n## Notes\n\n- not me\n";
    expect(constraintsOf(md)).toEqual(["T must be positive.", "Return a new array."]);
    expect(constraintsOf("no section here")).toEqual([]);
  });
});
