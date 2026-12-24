import "server-only";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";
import { constraintsOf, humaniseMistake } from "./progressMath";
import {
  assessmentSchema,
  studyListSchema,
  byHandSchema, derivationSchema, type Derivation,
  conceptSchema,
  explainerSchema,
  shapeSchema,
  quizSchema,
  slugSchema,
  trackSchema,
  type Assessment,
  type StudyListSpec,
  type ByHand,
  type Concept,
  type Explainer,
  type Paper,
  type ShapePuzzle,
  type Quiz,
} from "@nopelo/content-schema";

// apps/web is the working directory for `next dev` and `next build`.
export const CONTENT_ROOT = path.resolve(process.cwd(), "../../content/tracks");

export type CodeItem = {
  concept: Concept;
  entry: string;
  statement: string;
  starter: string;
  /** Sample tests only. Hidden tests are never read by the web app. */
  sampleTests: string;
  /** Bullets from the "Constraints" section of the statement. */
  constraints: string[];
  /** Names of the mistakes the hidden tests are built to catch (file names only, never the code). */
  pitfalls: string[];
};

export async function findConceptDir(track: string, conceptId: string): Promise<string | null> {
  // Route params become file paths, so only accept plain slugs.
  if (!slugSchema.safeParse(track).success || !slugSchema.safeParse(conceptId).success) return null;
  const trackDir = path.join(CONTENT_ROOT, track);
  let modules: string[];
  try {
    modules = await readdir(trackDir);
  } catch {
    return null;
  }
  for (const module of modules) {
    const dir = path.join(trackDir, module, conceptId);
    try {
      await readFile(path.join(dir, "concept.yaml"));
      return dir;
    } catch {
      // not in this module
    }
  }
  return null;
}

export async function loadCodeItem(track: string, conceptId: string): Promise<CodeItem | null> {
  const dir = await findConceptDir(track, conceptId);
  if (!dir) return null;

  const concept = conceptSchema.parse(parse(await readFile(path.join(dir, "concept.yaml"), "utf8")));
  const item = concept.items.find((i) => i.type === "code");
  if (!item || !item.entry) return null;

  const codeDir = path.join(/*turbopackIgnore: true*/ dir, item.path);
  // Item paths come from content files; keep them inside the concept folder.
  if (!codeDir.startsWith(dir + path.sep)) return null;
  const [statement, starter, sampleTests] = await Promise.all([
    readFile(path.join(/*turbopackIgnore: true*/ codeDir, "problem.md"), "utf8"),
    readFile(path.join(/*turbopackIgnore: true*/ codeDir, "starter.py"), "utf8"),
    readFile(path.join(/*turbopackIgnore: true*/ codeDir, "tests_sample.py"), "utf8"),
  ]);
  let wrongNames: string[] = [];
  try {
    wrongNames = (await readdir(path.join(/*turbopackIgnore: true*/ codeDir, "wrong")))
      .filter((f) => f.endsWith(".py"))
      .map((f) => f.slice(0, -3))
      .sort();
  } catch {
    // no wrong/ folder
  }
  return {
    concept,
    entry: item.entry,
    statement,
    starter,
    sampleTests,
    constraints: constraintsOf(statement),
    pitfalls: wrongNames.map(humaniseMistake),
  };
}

const STEP_ORDER = ["explainer", "derivation", "by_hand", "shape", "code", "quiz"] as const;
export function firstStepOf(types: string[]): (typeof STEP_ORDER)[number] {
  return STEP_ORDER.find((t) => types.includes(t)) ?? "code";
}

/** The page for a step. Code is the concept's own URL, so existing links keep working. */
export const STEP_PATH = { explainer: "/explain", derivation: "/derivation", by_hand: "/by-hand", shape: "/shapes", code: "", quiz: "/quiz" } as const;

export type CatalogConcept = {
  id: string;
  title: string;
  summary: string;
  difficulty: "easy" | "medium" | "hard" | null;
  prerequisites: string[];
  /** Every step the concept has, in the order of its items. Mastery is scored over these. */
  steps: ("explainer" | "derivation" | "by_hand" | "shape" | "code" | "quiz")[];
  /** The first step a learner should open: explain when the concept has one, otherwise the first item. */
  firstStep: "explainer" | "derivation" | "by_hand" | "shape" | "code" | "quiz";
};
export type CatalogModule = { id: string; title: string; concepts: CatalogConcept[] };
export type CatalogTrack = {
  id: string;
  title: string;
  summary: string;
  order: number;
  kind: "track" | "capstone";
  modules: CatalogModule[];
};

/** Every track with its modules and concepts in teaching order. Tracks with no concepts yet come back empty. */
export async function loadCatalog(): Promise<CatalogTrack[]> {
  const entries = await readdir(CONTENT_ROOT, { withFileTypes: true });
  const tracks: CatalogTrack[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const trackDir = path.join(CONTENT_ROOT, entry.name);
    const track = trackSchema.parse(parse(await readFile(path.join(trackDir, "track.yaml"), "utf8")));
    const modules: CatalogModule[] = [];
    for (const mod of track.modules) {
      const concepts: CatalogConcept[] = [];
      for (const conceptId of mod.concepts) {
        const concept = conceptSchema.parse(
          parse(await readFile(path.join(trackDir, mod.id, conceptId, "concept.yaml"), "utf8")),
        );
        const code = concept.items.find((i) => i.type === "code");
        concepts.push({
          id: concept.id,
          title: concept.title,
          summary: concept.summary,
          difficulty: code?.difficulty ?? null,
          prerequisites: concept.prerequisites,
          steps: concept.items.map((i) => i.type),
          firstStep: firstStepOf(concept.items.map((i) => i.type)),
        });
      }
      modules.push({ id: mod.id, title: mod.title, concepts });
    }
    tracks.push({ id: track.id, title: track.title, summary: track.summary, order: track.order, kind: track.kind, modules });
  }
  return tracks.sort((a, b) => a.order - b.order);
}

export function conceptCount(track: CatalogTrack): number {
  return track.modules.reduce((n, m) => n + m.concepts.length, 0);
}

async function readItemYaml(track: string, conceptId: string, type: "by_hand" | "quiz" | "explainer" | "shape" | "derivation", file: string): Promise<unknown | null> {
  const dir = await findConceptDir(track, conceptId);
  if (!dir) return null;
  const concept = conceptSchema.parse(parse(await readFile(path.join(dir, "concept.yaml"), "utf8")));
  const item = concept.items.find((i) => i.type === type);
  if (!item) return null;
  const itemDir = path.join(/*turbopackIgnore: true*/ dir, item.path);
  if (!itemDir.startsWith(dir + path.sep)) return null;
  return parse(await readFile(path.join(/*turbopackIgnore: true*/ itemDir, file), "utf8"));
}

/** The full by-hand exercise, answers included. Server only: send `publicByHand` to the browser. */
export async function loadByHand(track: string, conceptId: string): Promise<ByHand | null> {
  const raw = await readItemYaml(track, conceptId, "by_hand", "by_hand.yaml");
  return raw ? byHandSchema.parse(raw) : null;
}

/** The full derivation, expected lines included. Server only: send `publicDerivation` to the browser. */
export async function loadDerivation(track: string, conceptId: string): Promise<Derivation | null> {
  const raw = await readItemYaml(track, conceptId, "derivation", "derivation.yaml");
  return raw ? derivationSchema.parse(raw) : null;
}

/** The explainer carries no answers, so it can go to the browser as it is. */
/** The paper a concept is based on, if it has one. */
export async function loadPaper(track: string, conceptId: string): Promise<Paper | null> {
  const dir = await findConceptDir(track, conceptId);
  if (!dir) return null;
  return conceptSchema.parse(parse(await readFile(path.join(/*turbopackIgnore: true*/ dir, "concept.yaml"), "utf8"))).paper ?? null;
}

export async function loadExplainer(track: string, conceptId: string): Promise<Explainer | null> {
  const raw = await readItemYaml(track, conceptId, "explainer", "explainer.yaml");
  return raw ? explainerSchema.parse(raw) : null;
}

/** The full shape puzzle, answers included. Server only: send `publicShape` to the browser. */
export async function loadShapes(track: string, conceptId: string): Promise<ShapePuzzle | null> {
  const raw = await readItemYaml(track, conceptId, "shape", "shape.yaml");
  return raw ? shapeSchema.parse(raw) : null;
}

/** The full quiz, answers and explanations included. Server only: send `publicQuiz` to the browser. */
export async function loadQuiz(track: string, conceptId: string): Promise<Quiz | null> {
  const raw = await readItemYaml(track, conceptId, "quiz", "quiz.yaml");
  return raw ? quizSchema.parse(raw) : null;
}

/** Which steps a concept has, in learning order. Used for the step tabs. */
export async function loadSteps(track: string, conceptId: string): Promise<("explainer" | "derivation" | "by_hand" | "shape" | "code" | "quiz")[]> {
  const dir = await findConceptDir(track, conceptId);
  if (!dir) return [];
  const concept = conceptSchema.parse(parse(await readFile(path.join(dir, "concept.yaml"), "utf8")));
  return (["explainer", "derivation", "by_hand", "shape", "code", "quiz"] as const).filter((t) => concept.items.some((i) => i.type === t));
}

const ASSESSMENT_ROOT = path.resolve(CONTENT_ROOT, "../assessments");

/** Every mock assessment, in order, answers included. Server only: send `publicAssessment` to the browser. */
export async function loadAssessments(): Promise<Assessment[]> {
  let files: string[] = [];
  try {
    files = (await readdir(/*turbopackIgnore: true*/ ASSESSMENT_ROOT)).filter((f) => f.endsWith(".yaml"));
  } catch {
    return [];
  }
  const all = await Promise.all(
    files.map(async (f) => assessmentSchema.parse(parse(await readFile(path.join(/*turbopackIgnore: true*/ ASSESSMENT_ROOT, f), "utf8")))),
  );
  return all.sort((a, b) => a.order - b.order);
}

export async function loadAssessment(id: string): Promise<Assessment | null> {
  if (!slugSchema.safeParse(id).success) return null;
  return (await loadAssessments()).find((a) => a.id === id) ?? null;
}

const STUDY_LIST_ROOT = path.resolve(CONTENT_ROOT, "../study-lists");

/** The curated study lists, in order. Concepts that no longer exist are dropped quietly so a rename never breaks the page. */
export async function loadStudyLists(): Promise<StudyListSpec[]> {
  let files: string[] = [];
  try {
    files = (await readdir(/*turbopackIgnore: true*/ STUDY_LIST_ROOT)).filter((f) => f.endsWith(".yaml"));
  } catch {
    return [];
  }
  const all = await Promise.all(
    files.map(async (f) => studyListSchema.parse(parse(await readFile(path.join(/*turbopackIgnore: true*/ STUDY_LIST_ROOT, f), "utf8")))),
  );
  return all.sort((a, b) => a.order - b.order);
}

/** One search entry per concept, linking to its first step. Used by the header search on every page. */
export function searchItemsFromCatalog(catalog: Awaited<ReturnType<typeof loadCatalog>>): { title: string; track: string; href: string }[] {
  return catalog.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => ({ title: c.title, track: t.title, href: `/learn/${t.id}/${c.id}${STEP_PATH[c.firstStep]}` }))));
}
