import type { Assessment, ByHand, Quiz, ShapePuzzle } from "@nopelo/content-schema";

/**
 * What the browser may see. Answers, tolerances and explanations stay on the server:
 * a by-hand grid is sent as its shape only, and a quiz question without its answer.
 */
export type PublicGrid = { label: string; caption?: string; blank: boolean; rows: number[][] | null; shape: [number, number] };
export type PublicByHand = { title: string; instructions: string; grids: PublicGrid[] };

export function publicByHand(spec: ByHand): PublicByHand {
  return {
    title: spec.title,
    instructions: spec.instructions,
    grids: spec.grids.map((g) => ({
      label: g.label,
      caption: g.caption,
      blank: g.blank,
      rows: g.blank ? null : g.rows,
      shape: [g.rows.length, g.rows[0].length],
    })),
  };
}

export type PublicQuestion =
  | { type: "mc"; prompt: string; options: string[] }
  | { type: "numeric"; prompt: string }
  | { type: "bug"; prompt: string; lines: string[] };
export type PublicQuiz = { title: string; questions: PublicQuestion[] };

export function publicQuiz(quiz: Quiz): PublicQuiz {
  return {
    title: quiz.title,
    questions: quiz.questions.map((q): PublicQuestion => {
      if (q.type === "mc") return { type: "mc", prompt: q.prompt, options: q.options };
      if (q.type === "bug") return { type: "bug", prompt: q.prompt, lines: q.lines };
      return { type: "numeric", prompt: q.prompt };
    }),
  };
}

/** A step to solve is sent as the number of boxes to show, never the shape itself. */
export type PublicShapeStep = { code: string; comment?: string; op: string; given: boolean; shape: number[] | null; dims: number };
export type PublicShape = { title: string; instructions: string; rules: ShapePuzzle["rules"]; steps: PublicShapeStep[] };

export function publicShape(spec: ShapePuzzle): PublicShape {
  return {
    title: spec.title,
    instructions: spec.instructions,
    rules: spec.rules,
    steps: spec.steps.map((st) => ({ code: st.code, comment: st.comment, op: st.op, given: st.given, shape: st.given ? st.shape : null, dims: st.shape.length })),
  };
}

export type PublicAssessment = { id: string; title: string; summary: string; questions: (PublicQuestion & { track: string; concept: string })[] };

export function publicAssessment(a: Assessment): PublicAssessment {
  const pub = publicQuiz({ title: a.title, questions: a.questions.map((q) => q.question) });
  return { id: a.id, title: a.title, summary: a.summary, questions: pub.questions.map((q, i) => ({ ...q, track: a.questions[i].track, concept: a.questions[i].concept })) };
}

export type PublicDerivationLine = { label: string; blank: boolean; expr: string | null; hintCount: number };
export type PublicDerivation = { title: string; instructions: string; variables: string[]; lines: PublicDerivationLine[] };

/** Blank lines go out without their expression, and with only the number of hints they have. */
export function publicDerivation(spec: import("@nopelo/content-schema").Derivation): PublicDerivation {
  return {
    title: spec.title,
    instructions: spec.instructions,
    variables: spec.variables,
    lines: spec.lines.map((l) => ({ label: l.label, blank: l.blank, expr: l.blank ? null : l.expr, hintCount: l.blank ? l.hints.length : 0 })),
  };
}
