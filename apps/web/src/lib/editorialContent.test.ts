import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseEditorial } from "./editorialMath";

const ROOT = path.resolve(__dirname, "../../../../content/tracks");

function editorialFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) editorialFiles(p, out);
    else if (name === "editorial.md") out.push(p);
  }
  return out;
}

describe("editorial.md files", () => {
  const files = editorialFiles(ROOT);
  it("exist for some problems", () => expect(files.length).toBeGreaterThan(0));
  for (const f of files) {
    const label = path.relative(ROOT, f);
    it(`${label} sits next to a solution and has a heading, prose and code`, () => {
      expect(existsSync(path.join(path.dirname(f), "solution.py"))).toBe(true);
      const blocks = parseEditorial(readFileSync(f, "utf8"));
      expect(blocks.some((b) => b.kind === "h")).toBe(true);
      expect(blocks.some((b) => b.kind === "p")).toBe(true);
      expect(blocks.some((b) => b.kind === "code")).toBe(true);
      expect(blocks.every((b) => b.text.trim().length > 0)).toBe(true);
    });
  }
});
