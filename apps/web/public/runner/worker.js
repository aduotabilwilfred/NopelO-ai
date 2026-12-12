/* Runs the learner's Python in the browser with Pyodide (Python + NumPy in WebAssembly).
 * Only sample tests are ever sent here; hidden tests stay on the server.
 *
 * Messages in:  { id, code, tests }
 * Messages out: { type: "ready" } | { type: "load-error", error }
 *               { type: "result", id, ok: true, results } | { type: "result", id, ok: false, error }
 */
// Pyodide and NumPy are served from this app (see scripts/copy-runner.mjs), not from a CDN.
const PYODIDE_URL = "/runner/pyodide/";

importScripts(`${PYODIDE_URL}pyodide.js`);

const ready = (async () => {
  const pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
  await pyodide.loadPackage("numpy");
  const harness = await (await fetch("/runner/nopelo_testing.py")).text();
  pyodide.FS.writeFile("/home/pyodide/nopelo_testing.py", harness);
  pyodide.runPython("import sys\nsys.path.insert(0, '/home/pyodide')\nimport nopelo_testing");
  return pyodide;
})();

ready.then(
  () => postMessage({ type: "ready" }),
  (error) => postMessage({ type: "load-error", error: String(error) }),
);

onmessage = async (event) => {
  const { id, code, tests } = event.data;
  try {
    const pyodide = await ready;
    pyodide.globals.set("_code", code);
    pyodide.globals.set("_tests", tests);
    const json = pyodide.runPython("import json\njson.dumps(nopelo_testing.run(_code, _tests))");
    postMessage({ type: "result", id, ok: true, results: JSON.parse(json) });
  } catch (error) {
    postMessage({ type: "result", id, ok: false, error: String(error) });
  }
};
