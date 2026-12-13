import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { derivationSchema } from "@nopelo/content-schema";
import { equivalent, parseExpr } from "./mathExpr";

const ROOT = path.resolve(__dirname, "../../../../content/tracks");
const files: string[] = [];
for (const t of readdirSync(ROOT)) for (const m of readdirSync(path.join(ROOT, t), { withFileTypes: true }).filter((d) => d.isDirectory())) for (const c of readdirSync(path.join(ROOT, t, m.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const f = path.join(ROOT, t, m.name, c.name, "derivation", "derivation.yaml");
  if (existsSync(f)) files.push(f);
}

describe("derivation content", () => {
  it("has derivations", () => expect(files.length).toBeGreaterThanOrEqual(4));
  for (const f of files) {
    const name = path.relative(ROOT, f);
    it(`${name} is valid and every continuation line equals the line before`, () => {
      const d = derivationSchema.parse(parse(readFileSync(f, "utf8")));
      d.lines.forEach((l, i) => {
        parseExpr(l.expr, d.variables);
        if (l.label === "" && i > 0) expect(equivalent(l.expr, d.lines[i - 1].expr, d.variables).status, `line ${i + 1}`).toBe("equivalent");
      });
    });
  }
});
