// Copies the shared Python test harness into public/ so the browser worker can load it.
// The same file is used by the server grader, so Run and Submit behave identically.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, "../../../packages/runner/python/nopelo_testing.py");
const target = resolve(here, "../public/runner/nopelo_testing.py");

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log("runner: copied nopelo_testing.py to public/runner/");
