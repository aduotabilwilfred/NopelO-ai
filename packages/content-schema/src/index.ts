import { z } from "zod";

/** Schema for `concept.yaml`: one concept and the learning items attached to it. */

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, digits and hyphens");

export const itemTypeSchema = z.enum([
  "explainer",
  "by_hand",
  "code",
  "shape",
  "quiz",
  "derivation",
]);

export const difficultySchema = z.enum(["easy", "medium", "hard"]);

export const conceptItemSchema = z
  .object({
    type: itemTypeSchema,
    /** Folder or file, relative to the concept folder. */
    path: z.string().min(1),
    difficulty: difficultySchema.optional(),
    is_premium: z.boolean().default(false),
    /** For code items: the function the learner implements. */
    entry: z.string().optional(),
  })
  .refine((item) => item.type !== "code" || Boolean(item.entry), {
    message: "code items need an entry function name",
    path: ["entry"],
  });

/** The paper a concept is based on. The excerpt in the lesson is written by us; this credits and links the original. */
export const paperSchema = z.object({
  title: z.string().min(1),
  authors: z.string().min(1),
  year: z.number().int().min(1900).max(2100),
  url: z.url({ protocol: /^https$/ }),
});
export type Paper = z.infer<typeof paperSchema>;

export const conceptSchema = z.object({
  id: slug,
  title: z.string().min(1),
  track: slug,
  module: slug,
  summary: z.string().min(1),
  prerequisites: z.array(slug).default([]),
  paper: paperSchema.optional(),
  items: z.array(conceptItemSchema).min(1),
});

export type ItemType = z.infer<typeof itemTypeSchema>;
export type ConceptItem = z.infer<typeof conceptItemSchema>;
export type Concept = z.infer<typeof conceptSchema>;

/** Schema for `track.yaml`: a track, its modules, and the concepts in each module in teaching order. */
export const trackSchema = z.object({
  id: slug,
  title: z.string().min(1),
  summary: z.string().min(1),
  order: z.number().int().positive(),
  /** capstone: steps open in order, and each one starts from the learner's accepted code of the step before. */
  kind: z.enum(["track", "capstone"]).default("track"),
  modules: z
    .array(z.object({ id: slug, title: z.string().min(1), concepts: z.array(slug).min(1) }))
    .default([]),
});

export type Track = z.infer<typeof trackSchema>;

/** One result from the test harness (Python side: packages/runner/python/nopelo_testing.py). */
export const testResultSchema = z.object({
  name: z.string(),
  passed: z.boolean(),
  check_type: z.string(),
  message: z.string().nullable(),
  expected: z.string().nullable(),
  actual: z.string().nullable(),
});

export type TestResult = z.infer<typeof testResultSchema>;

/**
 * By-hand exercise (`by_hand/by_hand.yaml`): small grids the learner fills in with a pencil.
 * Each grid is either shown as given, or is a set of blanks whose `rows` hold the answers.
 * The answers never leave the server; the web app only sends the shape of the blanks.
 */
export const byHandGridSchema = z.object({
  label: z.string().min(1),
  caption: z.string().optional(),
  rows: z.array(z.array(z.number()).min(1)).min(1),
  blank: z.boolean().default(false),
  /**
   * Why the blanks have the values they do. A single string covers every cell of the grid; a list holds one
   * string per cell, row by row. Shown only after a learner reveals a cell, or has solved the grid.
   */
  explain: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]).optional(),
});

/** The explanation of one cell of a grid, or null when the grid has none. */
export function cellExplanation(grid: { rows: number[][]; explain?: string | string[] }, row: number, col: number): string | null {
  if (grid.explain === undefined) return null;
  if (typeof grid.explain === "string") return grid.explain;
  return grid.explain[row * grid.rows[0].length + col] ?? null;
}

export const byHandSchema = z
  .object({
    title: z.string().min(1),
    instructions: z.string().min(1),
    /** A blank is right when it is within this distance of the answer. */
    tolerance: z.number().positive().default(0.011),
    grids: z.array(byHandGridSchema).min(2),
  })
  .refine((e) => e.grids.some((g) => g.blank), { message: "needs at least one grid of blanks", path: ["grids"] })
  .refine((e) => e.grids.every((g) => g.rows.every((r) => r.length === g.rows[0].length)), {
    message: "every row in a grid must be the same length",
    path: ["grids"],
  })
  .refine((e) => e.grids.every((g) => g.explain === undefined || g.blank), {
    message: "only a grid of blanks can have an explanation",
    path: ["grids"],
  })
  .refine(
    (e) => e.grids.every((g) => g.explain === undefined || typeof g.explain === "string" || g.explain.length === g.rows.length * g.rows[0].length),
    { message: "a list of explanations needs exactly one entry per cell", path: ["grids"] },
  );

/**
 * Derivation (`derivation/derivation.yaml`): a worked derivation as numbered lines. Given lines are shown; blank lines
 * hold the expected expression in `expr`, which never leaves the server. Hints are revealed one at a time and are free.
 */
export const derivationLineSchema = z.object({
  /** What stands before the expression, e.g. "σ′(x) =". */
  label: z.string().default(""),
  expr: z.string().min(1),
  blank: z.boolean().default(false),
  hints: z.array(z.string().min(1)).max(3).default([]),
});

export const derivationSchema = z
  .object({
    title: z.string().min(1),
    instructions: z.string().min(1),
    /** Variable names learners may use besides e and pi. */
    variables: z.array(z.string().regex(/^[a-z]$/)).min(1).default(["x"]),
    lines: z.array(derivationLineSchema).min(3),
  })
  .refine((d) => d.lines.some((l) => l.blank), { message: "needs at least one blank line", path: ["lines"] })
  .refine((d) => d.lines.every((l) => !l.blank || l.hints.length > 0), { message: "every blank line needs at least one hint", path: ["lines"] });

/** Quiz (`quiz/quiz.yaml`): short questions with an explanation shown after each answer. */
const explain = {
  explain_right: z.string().min(1),
  explain_wrong: z.string().min(1),
};

export const quizQuestionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("mc"),
    prompt: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(6),
    answer: z.number().int().nonnegative(),
    ...explain,
  }),
  z.object({
    type: z.literal("numeric"),
    prompt: z.string().min(1),
    answer: z.number(),
    tolerance: z.number().nonnegative().default(0),
    ...explain,
  }),
  z.object({
    type: z.literal("bug"),
    prompt: z.string().min(1),
    lines: z.array(z.string()).min(2),
    /** Index of the faulty line. */
    answer: z.number().int().nonnegative(),
    ...explain,
  }),
]);

export const quizSchema = z
  .object({ title: z.string().min(1), questions: z.array(quizQuestionSchema).min(1).max(12) })
  .superRefine((quiz, ctx) => {
    quiz.questions.forEach((q, i) => {
      const limit = q.type === "mc" ? q.options.length : q.type === "bug" ? q.lines.length : Infinity;
      if (q.type !== "numeric" && q.answer >= limit) {
        ctx.addIssue({ code: "custom", message: "answer index is out of range", path: ["questions", i, "answer"] });
      }
    });
  });

/**
 * Explainer (`explainer/explainer.yaml`): the "See it" step. Short text blocks around one interactive figure.
 * `vectors` blocks draw a 2-D plane where the learner drags vector tips and watches the numbers change.
 */
const pair = z.tuple([z.number(), z.number()]);

export const explainerBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text"),
    heading: z.string().min(1),
    paragraphs: z.array(z.string().min(1)).min(1),
    /** Shown on its own line in the maths font, for example "a · b = Σ aᵢbᵢ". */
    formula: z.string().optional(),
  }),
  z.object({
    type: z.literal("vectors"),
    /** dot: two vectors, a · b. cosine: two vectors, the angle. length: one vector, its length. unit: one vector and its unit vector. */
    variant: z.enum(["dot", "cosine", "length", "unit"]),
    a: pair,
    b: pair.optional(),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("matrix"),
    /** A 2 by 2 matrix as rows. The learner drags its two columns. */
    matrix: z.tuple([pair, pair]),
    /** The vector the matrix is applied to. */
    x: pair.default([1, 1]),
    /** When true the matrix is fixed and the learner drags x instead, to hunt for eigenvectors. */
    dragX: z.boolean().default(false),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("curve"),
    /** Which curve to draw. The learner drags a point along it and shrinks the step h. */
    fn: z.enum(["square", "cube", "sin", "exp", "sigmoid", "log"]),
    x: z.number().default(1),
    /** The starting step between the two points of the secant line. */
    h: z.number().positive().default(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("contour"),
    /** A surface seen from above. The learner drags a point and takes downhill steps. */
    fn: z.enum(["bowl", "valley", "saddle"]),
    x: z.number().default(2),
    y: z.number().default(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("bayes"),
    /** 1000 people as dots. Three sliders set how common the condition is and how good the test is. */
    prior: z.number().min(0).max(0.5).default(0.01),
    sensitivity: z.number().min(0).max(1).default(0.95),
    falsePositive: z.number().min(0).max(0.5).default(0.05),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("sampling"),
    /** Flip coins or roll dice with a seeded generator and watch the running mean settle. */
    kind: z.enum(["coin", "die"]),
    seed: z.number().int().default(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("distribution"),
    /** binomial: drag n and p. normal: drag the mean, spread and a probe point. likelihood: find the best coin bias for the data. */
    kind: z.enum(["binomial", "normal", "likelihood"]),
    n: z.number().int().min(1).max(40).default(10),
    p: z.number().min(0).max(1).default(0.5),
    mu: z.number().default(0),
    sigma: z.number().positive().default(1),
    /** For the likelihood figure: how many heads were seen in n flips. */
    heads: z.number().int().min(0).default(7),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("descent"),
    /** A point rolls downhill: bowl has one valley, bumpy has two. Change the learning rate and press Step. */
    fn: z.enum(["bowl", "bumpy"]),
    x: z.number().default(3),
    lr: z.number().positive().max(1.2).default(0.1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("optimisers"),
    /** Gradient descent, momentum and Adam race down the same narrow valley. */
    lr: z.number().positive().max(0.25).default(0.03),
    beta: z.number().min(0).max(0.99).default(0.9),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("attention"),
    /** A heatmap of a small, fixed self-attention layer over these tokens. Click a token to inspect its row. */
    tokens: z.array(z.string().min(1)).min(2).max(8),
    seed: z.number().int().default(3),
    /** Start with the causal mask switched on. */
    causal: z.boolean().default(false),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("kmeans"),
    /** Number of clusters to start with (1 to 6). The learner can change it. */
    k: z.number().int().min(1).max(6).default(3),
    /** Seed for the 60 sample points. */
    seed: z.number().int().min(1).max(99).default(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("sampler"),
    /** Next-token probabilities after "the cat sat on the", with sliders for temperature, top-k and top-p. */
    temperature: z.number().min(0.1).max(2.5).default(1),
    /** 8 means off (the vocabulary has 8 tokens). */
    topK: z.number().int().min(1).max(8).default(8),
    /** 1 means off. */
    topP: z.number().min(0.1).max(1).default(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("facts"),
    heading: z.string().min(1),
    intro: z.string().optional(),
    items: z.array(z.object({ title: z.string().min(1), detail: z.string().min(1) })).min(2).max(4),
  }),
  z.object({ type: z.literal("code"), heading: z.string().min(1), code: z.string().min(1) }),
  z.object({
    type: z.literal("notation"),
    /** A paper's symbols and what each one means. */
    heading: z.string().min(1),
    items: z.array(z.object({ symbol: z.string().min(1), meaning: z.string().min(1) })).min(2).max(10),
  }),
]);

export const explainerSchema = z
  .object({
    title: z.string().min(1),
    minutes: z.number().int().positive().default(2),
    blocks: z.array(explainerBlockSchema).min(2),
  })
  .superRefine((e, ctx) => {
    e.blocks.forEach((b, i) => {
      if (b.type === "vectors" && (b.variant === "dot" || b.variant === "cosine") && !b.b) {
        ctx.addIssue({ code: "custom", message: `${b.variant} needs a second vector b`, path: ["blocks", i, "b"] });
      }
      if (b.type === "vectors" && b.a[0] === 0 && b.a[1] === 0) {
        ctx.addIssue({ code: "custom", message: "a vector cannot start at the origin", path: ["blocks", i, "a"] });
      }
    });
  });

/**
 * Shape puzzle (`shape/shape.yaml`): follow a value through a few NumPy steps and type the shape after each one.
 * The first step is `given`, and later steps may be too (for a second input). Every other step has its shape hidden from the browser and graded on the server.
 */
export const shapeStepSchema = z.object({
  code: z.string().min(1),
  comment: z.string().optional(),
  /** A short tag such as matmul or transpose. Matches a name in `rules` when there is one. */
  op: z.string().min(1),
  shape: z.array(z.number().int().positive()).min(1).max(4),
  given: z.boolean().default(false),
  /** Shown when the learner's answer for this step is wrong. Required unless the step is given. */
  explain: z.string().optional(),
});

export const shapeSchema = z
  .object({
    title: z.string().min(1),
    instructions: z.string().min(1),
    rules: z
      .array(z.object({ op: z.string().min(1), color: z.enum(["sky", "sun", "mint", "grape"]).default("sky"), rule: z.string().min(1) }))
      .max(6)
      .default([]),
    steps: z.array(shapeStepSchema).min(3).max(8),
  })
  .refine((e) => e.steps.some((s) => !s.given), { message: "needs at least one step to solve", path: ["steps"] })
  .superRefine((e, ctx) => {
    if (!e.steps[0].given) ctx.addIssue({ code: "custom", message: "the first step must be given", path: ["steps", 0, "given"] });
    e.steps.forEach((st, i) => {
      if (!st.given && !st.explain) ctx.addIssue({ code: "custom", message: "a step to solve needs an explanation", path: ["steps", i, "explain"] });
    });
  });


/**
 * Untimed mock assessment (`content/assessments/<id>.yaml`): questions drawn across concepts, graded together at the end.
 * Each question names the concept it tests, so the results can point back to what to revisit.
 */
export const assessmentSchema = z.object({
  id: slug,
  title: z.string().min(1),
  summary: z.string().min(1),
  order: z.number().int().positive(),
  /** Hidden assessments are used by the app itself (the placement check) and are not listed with the mocks. */
  hidden: z.boolean().default(false),
  questions: z
    .array(z.object({ track: slug, concept: slug, question: quizQuestionSchema }))
    .min(3)
    .max(30),
}).superRefine((a, ctx) => {
  a.questions.forEach(({ question: q }, i) => {
    const limit = q.type === "mc" ? q.options.length : q.type === "bug" ? q.lines.length : Infinity;
    if (q.type !== "numeric" && q.answer >= limit) {
      ctx.addIssue({ code: "custom", message: "answer index is out of range", path: ["questions", i, "question", "answer"] });
    }
  });
});
export type Assessment = z.infer<typeof assessmentSchema>;

/** Curated study list (`content/study-lists/<id>.yaml`): a named, ordered set of concepts shown to every learner. */
export const studyListSchema = z.object({
  id: slug,
  order: z.number().int().positive(),
  title: z.string().min(1).max(60),
  summary: z.string().min(1).max(160),
  color: z.enum(["grape", "sky", "mint", "sun", "pink", "peach"]),
  items: z.array(z.object({ track: slug, concept: slug })).min(1).max(60),
});
export type StudyListSpec = z.infer<typeof studyListSchema>;

export type Explainer = z.infer<typeof explainerSchema>;
export type ExplainerBlock = z.infer<typeof explainerBlockSchema>;
export type ByHand = z.infer<typeof byHandSchema>;
export type Derivation = z.infer<typeof derivationSchema>;
export type ShapePuzzle = z.infer<typeof shapeSchema>;
export type Quiz = z.infer<typeof quizSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;

export { slug as slugSchema };
