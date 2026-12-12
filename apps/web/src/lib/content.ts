import "server-only";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";
import { conceptSchema, slugSchema, trackSchema, type Concept } from "@nopelo/content-schema";

// apps/web is the working directory for `next dev` and `next build`.
export const CONTENT_ROOT = path.resolve(process.cwd(), "../../content/tracks");

export type CodeItem = {
  concept: Concept;
  entry: string;
  statement: string;
  starter: string;
  /** Sample tests only. Hidden tests are never read by the web app. */
  sampleTests: string;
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
  return { concept, entry: item.entry, statement, starter, sampleTests };
}

export type CatalogConcept = {
  id: string;
  title: string;
  summary: string;
  difficulty: "easy" | "medium" | "hard" | null;
  prerequisites: string[];
};
export type CatalogModule = { id: string; title: string; concepts: CatalogConcept[] };
export type CatalogTrack = {
  id: string;
  title: string;
  summary: string;
  order: number;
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
        });
      }
      modules.push({ id: mod.id, title: mod.title, concepts });
    }
    tracks.push({ id: track.id, title: track.title, summary: track.summary, order: track.order, modules });
  }
  return tracks.sort((a, b) => a.order - b.order);
}

export function conceptCount(track: CatalogTrack): number {
  return track.modules.reduce((n, m) => n + m.concepts.length, 0);
}
