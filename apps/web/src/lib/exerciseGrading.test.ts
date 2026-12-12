import { byHandSchema, quizQuestionSchema } from "@nopelo/content-schema";
import { describe, expect, it } from "vitest";
import { cellKey, gradeByHand, isCorrect, parseNumber, quizPassed } from "./exerciseGrading";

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
