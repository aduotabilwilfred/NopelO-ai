import type { Derivation } from "@nopelo/content-schema";
import { equivalent } from "./mathExpr";

export type LineVerdict =
  | { line: number; status: "equivalent" }
  | { line: number; status: "different"; message: string }
  | { line: number; status: "unreadable"; message: string }
  | { line: number; status: "empty"; message: string };
export type DerivationVerdict = { lines: LineVerdict[]; correct: number; total: number; solved: boolean };

/** Check every blank line. `answers` is keyed by the line's index. A blank left empty is not wrong, just unanswered. */
export function gradeDerivation(spec: Derivation, answers: Record<string, string>): DerivationVerdict {
  const lines: LineVerdict[] = [];
  spec.lines.forEach((l, i) => {
    if (!l.blank) return;
    const given = (answers[String(i)] ?? "").trim();
    if (given === "") return void lines.push({ line: i, status: "empty", message: "Fill this line in." });
    const r = equivalent(given, l.expr, spec.variables);
    if (r.status === "equivalent") lines.push({ line: i, status: "equivalent" });
    else if (r.status === "unreadable") lines.push({ line: i, status: "unreadable", message: r.reason });
    else {
      const at = Object.entries(r.at).map(([k, v]) => `${k} = ${Math.round(v * 100) / 100}`).join(", ");
      lines.push({ line: i, status: "different", message: `Not equivalent: it differs from the line we need, for example at ${at}.` });
    }
  });
  const correct = lines.filter((v) => v.status === "equivalent").length;
  return { lines, correct, total: lines.length, solved: lines.length > 0 && correct === lines.length };
}

/** Hint number `n` (from 0) for a blank line, or null. */
export function hintFor(spec: Derivation, line: number, n: number): string | null {
  const l = spec.lines[line];
  return l?.blank ? (l.hints[n] ?? null) : null;
}
