import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";
import { conceptSchema } from "@nopelo/content-schema";
import { findConceptDir } from "./content";

/**
 * Sample + hidden tests, for grading only.
 * This is the ONLY module that reads tests_hidden.py. Only the submit route may import it,
 * and its result goes to the grader, never to the browser.
 */
export async function loadGradingTests(track: string, conceptId: string): Promise<string | null> {
  const dir = await findConceptDir(track, conceptId);
  if (!dir) return null;
  const concept = conceptSchema.parse(parse(await readFile(path.join(dir, "concept.yaml"), "utf8")));
  const item = concept.items.find((i) => i.type === "code");
  if (!item || !item.entry) return null;
  const codeDir = path.join(/*turbopackIgnore: true*/ dir, item.path);
  if (!codeDir.startsWith(dir + path.sep)) return null;
  const [sample, hidden] = await Promise.all([
    readFile(path.join(/*turbopackIgnore: true*/ codeDir, "tests_sample.py"), "utf8"),
    readFile(path.join(/*turbopackIgnore: true*/ codeDir, "tests_hidden.py"), "utf8"),
  ]);
  return `${sample}\n\n${hidden}`;
}
