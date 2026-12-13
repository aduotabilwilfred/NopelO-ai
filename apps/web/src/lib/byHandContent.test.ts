import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { byHandSchema, cellExplanation } from "@nopelo/content-schema";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const ROOT = path.resolve(__dirname, "../../../../content/tracks");

function byHandFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) byHandFiles(p, out);
    else if (name === "by_hand.yaml") out.push(p);
  }
  return out;
}

describe("by_hand.yaml files", () => {
  const files = byHandFiles(ROOT);
  it("exist for many concepts", () => expect(files.length).toBeGreaterThan(100));
  for (const f of files) {
    it(`${path.relative(ROOT, f)} parses, and every blank cell says why it has its value`, () => {
      const spec = byHandSchema.parse(parse(readFileSync(f, "utf8")));
      spec.grids.forEach((g) => {
        if (!g.blank) return;
        g.rows.forEach((row, r) =>
          row.forEach((_, c) => {
            const text = cellExplanation(g, r, c);
            expect(text, `grid "${g.label}" row ${r} column ${c}`).toBeTruthy();
            expect(text!.trim().length).toBeGreaterThanOrEqual(5);
          }),
        );
      });
    });
  }
});
