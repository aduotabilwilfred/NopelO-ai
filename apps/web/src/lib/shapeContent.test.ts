import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { shapeSchema } from "@nopelo/content-schema";
import { gradeShapes, shapeKey } from "./exerciseGrading";

const ROOT = path.resolve(__dirname, "../../../../content/tracks");
const files: string[] = [];
for (const t of readdirSync(ROOT)) for (const m of readdirSync(path.join(ROOT, t), { withFileTypes: true }).filter((d) => d.isDirectory())) for (const c of readdirSync(path.join(ROOT, t, m.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const f = path.join(ROOT, t, m.name, c.name, "shape", "shape.yaml");
  if (existsSync(f)) files.push(f);
}

describe("shape content", () => {
  it("has the shape puzzles", () => expect(files.length).toBeGreaterThanOrEqual(14));
  for (const f of files) {
    it(`${path.relative(ROOT, f)} is valid, explained, and solvable`, () => {
      const spec = shapeSchema.parse(parse(readFileSync(f, "utf8")));
      const ops = new Set(spec.rules.map((r) => r.op));
      expect(spec.steps.some((s) => !s.given)).toBe(true);
      spec.steps.forEach((s, i) => {
        if (!s.given) {
          expect(ops.has(s.op), `step ${i + 1} uses op "${s.op}" with no rule`).toBe(true);
          expect(s.explain, `step ${i + 1} has no explanation`).toBeTruthy();
        }
      });
      const answers: Record<string, string> = {};
      spec.steps.forEach((s, i) => { if (!s.given) s.shape.forEach((v, d) => { answers[shapeKey(i, d)] = String(v); }); });
      expect(gradeShapes(spec, answers).solved).toBe(true);
    });
  }
});
