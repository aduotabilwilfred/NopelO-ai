import { describe, expect, it } from "vitest";
import { assessmentSchema } from "@nopelo/content-schema";
import { gradeAssessment } from "./assessmentGrading";

const q = (concept: string, question: object) => ({ track: "calculus", concept, question: { explain_right: "yes", explain_wrong: "no", ...question } });
const spec = assessmentSchema.parse({
  id: "demo", title: "Demo", summary: "s", order: 1,
  questions: [
    q("a", { type: "mc", prompt: "p", options: ["x", "y"], answer: 1 }),
    q("a", { type: "numeric", prompt: "p", answer: 2.5, tolerance: 0.1 }),
    q("b", { type: "bug", prompt: "p", lines: ["l1", "l2"], answer: 0 }),
  ],
});

describe("gradeAssessment", () => {
  it("scores every answer and explains each", () => {
    const v = gradeAssessment(spec, [1, "2.55", 0]);
    expect(v.score).toBe(3);
    expect(v.revisit).toEqual([]);
    expect(v.questions.every((x) => x.explanation === "yes")).toBe(true);
  });
  it("counts blanks as wrong and lists concepts to revisit", () => {
    const v = gradeAssessment(spec, [0, null, 0]);
    expect(v.score).toBe(1);
    expect(v.questions[1].answered).toBe(false);
    expect(v.revisit).toEqual([{ track: "calculus", concept: "a", missed: 2 }]);
  });
  it("rejects an out-of-range answer in the schema", () => {
    expect(() => assessmentSchema.parse({ ...spec, questions: [q("a", { type: "mc", prompt: "p", options: ["x", "y"], answer: 5 }), ...spec.questions.slice(1)] })).toThrow();
  });
});
