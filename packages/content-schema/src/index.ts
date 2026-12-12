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

export const conceptSchema = z.object({
  id: slug,
  title: z.string().min(1),
  track: slug,
  module: slug,
  summary: z.string().min(1),
  prerequisites: z.array(slug).default([]),
  items: z.array(conceptItemSchema).min(1),
});

export type ItemType = z.infer<typeof itemTypeSchema>;
export type ConceptItem = z.infer<typeof conceptItemSchema>;
export type Concept = z.infer<typeof conceptSchema>;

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

export { slug as slugSchema };
