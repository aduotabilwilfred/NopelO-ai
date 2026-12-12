// Puts everything the in-browser Python runner needs under public/runner/, so the app serves it itself
// and never depends on a public CDN:
//   - the shared Python test harness (the same file the server grader uses, so Run and Submit behave identically)
//   - the Pyodide core files, from the pinned `pyodide` npm package
//   - the NumPy wheel, committed in runner-assets/ because the npm package does not ship packages
// The wheel's SHA-256 is checked against Pyodide's own lock file, so a wrong or corrupt wheel stops the build.
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const out = resolve(web, "public/runner");
const pyodideOut = resolve(out, "pyodide");
mkdirSync(pyodideOut, { recursive: true });

copyFileSync(resolve(web, "../../packages/runner/python/nopelo_testing.py"), resolve(out, "nopelo_testing.py"));

const pkg = resolve(web, "node_modules/pyodide");
if (!existsSync(pkg)) {
  console.error("runner: the pyodide package is missing. Run `pnpm install` first.");
  process.exit(1);
}
for (const file of ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  copyFileSync(resolve(pkg, file), resolve(pyodideOut, file));
}

const lock = JSON.parse(readFileSync(resolve(pkg, "pyodide-lock.json"), "utf8")).packages.numpy;
const wheel = resolve(web, "runner-assets", lock.file_name);
if (!existsSync(wheel)) {
  console.error(`runner: runner-assets/${lock.file_name} is missing. Pyodide wants exactly this NumPy build.`);
  process.exit(1);
}
const hash = createHash("sha256");
await new Promise((done, fail) => createReadStream(wheel).on("data", (c) => hash.update(c)).on("end", done).on("error", fail));
if (hash.digest("hex") !== lock.sha256) {
  console.error("runner: the NumPy wheel does not match Pyodide's lock file (SHA-256 differs).");
  process.exit(1);
}
copyFileSync(wheel, resolve(pyodideOut, lock.file_name));
console.log("runner: copied the test harness, Pyodide and NumPy to public/runner/");
