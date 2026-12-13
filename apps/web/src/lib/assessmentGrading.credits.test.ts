import { describe, expect, it } from "vitest";
import { betterCredit, creditsFromVerdict, fullMarks, type AssessmentVerdict } from "./assessmentGrading";

const q = (concept: string, correct: boolean) => ({ track: "t", concept, correct, answered: true, explanation: "" });
const verdict = (qs: ReturnType<typeof q>[]): AssessmentVerdict => ({ score: qs.filter((x) => x.correct).length, total: qs.length, questions: qs, revisit: [] });

describe("creditsFromVerdict", () => {
  it("groups questions by concept", () => {
    const c = creditsFromVerdict(verdict([q("a", true), q("a", false), q("b", true)]));
    expect(c).toEqual([{ track: "t", concept: "a", correct: 1, asked: 2 }, { track: "t", concept: "b", correct: 1, asked: 1 }]);
  });
});
describe("fullMarks", () => {
  it("needs every question right", () => {
    expect(fullMarks({ correct: 2, asked: 2 })).toBe(true);
    expect(fullMarks({ correct: 1, asked: 2 })).toBe(false);
    expect(fullMarks({ correct: 0, asked: 0 })).toBe(false);
  });
});
describe("betterCredit", () => {
  it("never lowers an earlier full-marks result", () => expect(betterCredit({ correct: 1, asked: 1 }, { correct: 0, asked: 1 })).toEqual({ correct: 1, asked: 1 }));
  it("takes a new full-marks result", () => expect(betterCredit({ correct: 0, asked: 1 }, { correct: 1, asked: 1 })).toEqual({ correct: 1, asked: 1 }));
  it("takes the first result when none is stored", () => expect(betterCredit(undefined, { correct: 0, asked: 2 })).toEqual({ correct: 0, asked: 2 }));
  it("keeps the higher partial score", () => expect(betterCredit({ correct: 1, asked: 3 }, { correct: 2, asked: 3 })).toEqual({ correct: 2, asked: 3 }));
});
