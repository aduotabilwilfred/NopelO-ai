import { describe, expect, it } from "vitest";
import { derivationSchema } from "@nopelo/content-schema";
import { gradeDerivation, hintFor } from "./derivationGrade";

const spec = derivationSchema.parse({
  title: "t", instructions: "i",
  lines: [
    { label: "σ(x) =", expr: "1/(1+e^(-x))" },
    { label: "σ′(x) =", expr: "e^(-x)/(1+e^(-x))^2", blank: true, hints: ["h1", "h2"] },
    { label: "", expr: "sigma(x)(1-sigma(x))", blank: true, hints: ["h3"] },
  ],
});

describe("gradeDerivation", () => {
  it("solves when every blank is equivalent, in any form", () => {
    const v = gradeDerivation(spec, { "1": "sigma(x)*(1-sigma(x))", "2": "e^(-x)/(1+e^(-x))^2" });
    expect(v.solved).toBe(true);
    expect([v.correct, v.total]).toEqual([2, 2]);
  });
  it("reports each blank on its own", () => {
    const v = gradeDerivation(spec, { "1": "e^(-x)/(1+e^(-x))", "2": "(1+" });
    expect(v.solved).toBe(false);
    expect(v.lines.map((l) => l.status)).toEqual(["different", "unreadable"]);
  });
  it("treats an empty blank as unanswered", () => {
    expect(gradeDerivation(spec, {}).lines.every((l) => l.status === "empty")).toBe(true);
  });
  it("hands out hints one at a time and only for blanks", () => {
    expect(hintFor(spec, 1, 0)).toBe("h1");
    expect(hintFor(spec, 1, 2)).toBeNull();
    expect(hintFor(spec, 0, 0)).toBeNull();
  });
});
