import { byHandSchema, cellExplanation, quizQuestionSchema, shapeSchema } from "@nopelo/content-schema";
import { describe, expect, it } from "vitest";
import { byHandExplanations, cellKey, gradeByHand, gradeShapes, isCorrect, parseNumber, quizPassed } from "./exerciseGrading";

const spec = byHandSchema.parse({
  title: "t",
  instructions: "i",
  grids: [
    { label: "a", rows: [[2, -1]] },
    { label: "p", rows: [[8, 0.24]], blank: true },
  ],
});

describe("parseNumber", () => {
  it("reads plain, negative and typographic-minus numbers", () => {
    expect(parseNumber("8")).toBe(8);
    expect(parseNumber(" -6 ")).toBe(-6);
    expect(parseNumber("−6")).toBe(-6);
    expect(parseNumber("0.5")).toBe(0.5);
  });
  it("rejects anything that is not a number", () => {
    for (const bad of ["", "abc", "1/2", "1,5", "NaN", "Infinity", "0x10"]) expect(parseNumber(bad)).toBeNaN();
  });
});

describe("gradeByHand", () => {
  it("marks each blank and reports solved only when all are right", () => {
    const partial = gradeByHand(spec, { [cellKey(1, 0, 0)]: "8", [cellKey(1, 0, 1)]: "0.9" });
    expect(partial.correct).toBe(1);
    expect(partial.total).toBe(2);
    expect(partial.solved).toBe(false);
    expect(partial.cells[cellKey(1, 0, 1)]).toEqual({ filled: true, correct: false });
    expect(gradeByHand(spec, { [cellKey(1, 0, 0)]: "8", [cellKey(1, 0, 1)]: "0.24" }).solved).toBe(true);
  });
  it("accepts a rounded answer within the tolerance and treats empty cells as unfilled", () => {
    const v = gradeByHand(spec, { [cellKey(1, 0, 1)]: "0.25" });
    expect(v.cells[cellKey(1, 0, 1)].correct).toBe(true);
    expect(v.cells[cellKey(1, 0, 0)]).toEqual({ filled: false, correct: false });
  });
  it("never counts given grids as blanks", () => {
    expect(Object.keys(gradeByHand(spec, {}).cells).every((k) => k.startsWith("1:"))).toBe(true);
  });
});

describe("isCorrect", () => {
  const mc = quizQuestionSchema.parse({ type: "mc", prompt: "p", options: ["a", "b"], answer: 1, explain_right: "r", explain_wrong: "w" });
  const num = quizQuestionSchema.parse({ type: "numeric", prompt: "p", answer: 0.6, tolerance: 0.01, explain_right: "r", explain_wrong: "w" });
  it("checks choice questions by index and never accepts text", () => {
    expect(isCorrect(mc, 1)).toBe(true);
    expect(isCorrect(mc, 0)).toBe(false);
    expect(isCorrect(mc, "1")).toBe(false);
  });
  it("checks numeric questions within tolerance", () => {
    expect(isCorrect(num, "0.6")).toBe(true);
    expect(isCorrect(num, "0.605")).toBe(true);
    expect(isCorrect(num, "0.7")).toBe(false);
    expect(isCorrect(num, "x")).toBe(false);
  });
});

describe("quizPassed", () => {
  it("needs three quarters", () => {
    expect(quizPassed(3, 4)).toBe(true);
    expect(quizPassed(2, 4)).toBe(false);
    expect(quizPassed(0, 0)).toBe(false);
  });
});

describe("gradeShapes", () => {
  const puzzle = shapeSchema.parse({
    title: "t",
    instructions: "i",
    steps: [
      { code: "x", op: "input", shape: [2, 3], given: true },
      { code: "x @ w", op: "matmul", shape: [2, 4], explain: "(2,3) @ (3,4) gives (2,4)" },
      { code: "y.T", op: "transpose", shape: [4, 2], explain: "swap the axes" },
    ],
  });
  it("skips the given step and grades the rest on their own", () => {
    const v = gradeShapes(puzzle, { "1_0": "2", "1_1": "4", "2_0": "4", "2_1": "3" });
    expect(Object.keys(v.steps)).toEqual(["1", "2"]);
    expect(v.steps["1"].correct).toBe(true);
    expect(v.steps["2"]).toMatchObject({ filled: true, correct: false, cells: [true, false], explain: "swap the axes" });
    expect([v.correct, v.total, v.solved]).toEqual([1, 2, false]);
  });
  it("never sends an explanation for a step that is right or not filled in yet", () => {
    const v = gradeShapes(puzzle, { "1_0": "2", "1_1": "4", "2_0": "4" });
    expect(v.steps["1"].explain).toBeUndefined();
    expect(v.steps["2"]).toMatchObject({ filled: false, correct: false });
    expect(v.steps["2"].explain).toBeUndefined();
  });
  it("accepts whole numbers only and solves when every step is right", () => {
    expect(gradeShapes(puzzle, { "1_0": "2.5", "1_1": "4", "2_0": "4", "2_1": "2" }).steps["1"].correct).toBe(false);
    expect(gradeShapes(puzzle, { "1_0": "2.0", "1_1": " 4 ", "2_0": "4", "2_1": "2" }).solved).toBe(true);
  });
});

describe("by-hand explanations", () => {
  const grid = (explain?: string | string[]) => ({ title: "t", instructions: "i", grids: [{ label: "a", rows: [[1]] }, { label: "p", rows: [[8, 9], [10, 11]], blank: true, explain }] });

  it("uses one string for every cell, or one string per cell row by row", () => {
    const one = byHandSchema.parse(grid("because"));
    expect(cellExplanation(one.grids[1], 1, 0)).toBe("because");
    const many = byHandSchema.parse(grid(["a", "b", "c", "d"]));
    expect(cellExplanation(many.grids[1], 0, 1)).toBe("b");
    expect(cellExplanation(many.grids[1], 1, 0)).toBe("c");
    expect(cellExplanation(byHandSchema.parse(grid()).grids[1], 0, 0)).toBeNull();
  });

  it("rejects a list of the wrong length and an explanation on a given grid", () => {
    expect(byHandSchema.safeParse(grid(["a", "b"])).success).toBe(false);
    const given = grid("x");
    given.grids[0] = { label: "a", rows: [[1]], explain: "x" } as never;
    expect(byHandSchema.safeParse(given).success).toBe(false);
  });

  it("collects explanations by cell key", () => {
    const spec2 = byHandSchema.parse(grid(["a", "b", "c", "d"]));
    expect(byHandExplanations(spec2)).toEqual({ "1:0:0": "a", "1:0:1": "b", "1:1:0": "c", "1:1:1": "d" });
    expect(byHandExplanations(byHandSchema.parse(grid()))).toEqual({});
  });
});
