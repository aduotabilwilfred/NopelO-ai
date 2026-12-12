import type { ByHand, Quiz } from "@nopelo/content-schema";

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
