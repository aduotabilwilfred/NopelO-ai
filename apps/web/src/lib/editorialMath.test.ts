import { describe, expect, it } from "vitest";
import { inAssistedWindow, isPassed } from "./assisted";
import { parseEditorial } from "./editorialMath";
import { diffLines, diffStats, withContext } from "./lineDiff";

describe("editorial markdown", () => {
  it("splits headings, paragraphs and code", () => {
    const b = parseEditorial("## Idea\n\nMultiply then\nsum.\n\n```\na*b\nsum\n```\n\nDone.");
    expect(b).toEqual([
      { kind: "h", text: "Idea" },
      { kind: "p", text: "Multiply then sum." },
      { kind: "code", text: "a*b\nsum" },
      { kind: "p", text: "Done." },
    ]);
  });
  it("closes an unterminated fence", () => {
    expect(parseEditorial("```\nx = 1")).toEqual([{ kind: "code", text: "x = 1" }]);
  });
});

describe("assisted window", () => {
  const t = new Date("2026-12-01T10:00:00Z");
  it("is 24 hours", () => {
    expect(inAssistedWindow(t, new Date("2026-12-02T09:59:00Z"))).toBe(true);
    expect(inAssistedWindow(t, new Date("2026-12-02T10:00:01Z"))).toBe(false);
  });
  it("both accepted kinds count as passed", () => {
    expect(isPassed("accepted") && isPassed("accepted_assisted")).toBe(true);
    expect(isPassed("wrong_answer")).toBe(false);
  });
});

describe("line diff", () => {
  const a = "d = q.shape[-1]\nscores = q @ k.T\nif mask:\n  x";
  const b = "d = q.shape[-1]\nscores = q @ k.swapaxes(-1, -2)\nif mask:\n  x";
  it("finds one removed and one added line", () => {
    const d = diffLines(a, b);
    expect(diffStats(d)).toEqual({ added: 1, removed: 1 });
    expect(d.find((l) => l.kind === "del")).toMatchObject({ oldNo: 2, newNo: null });
    expect(d.find((l) => l.kind === "add")).toMatchObject({ oldNo: null, newNo: 2 });
  });
  it("identical text has no changes", () => expect(diffStats(diffLines(a, a))).toEqual({ added: 0, removed: 0 }));
  it("trims to the changes plus context", () => {
    const long = Array.from({ length: 20 }, (_, i) => `l${i}`).join("\n");
    const changed = long.replace("l10", "CHANGED");
    expect(withContext(diffLines(long, changed), 2).length).toBe(2 + 2 + 2);
  });
});
