# NopelO

A learning platform for beginners to advanced.

Practice-first platform for learning the maths and code behind machine learning. Requirements live in the PRD; the build plan is the NopelO implementation plan.

## Layout

```
apps/web/               Next.js app (App Router, TypeScript, Tailwind v4)
packages/theme/         Design tokens from the design canvas (dark and light)
packages/content-schema/  Zod schema for concept.yaml, plus the test-result type
packages/runner/        Python test harness shared by the browser runner and the server grader
content/tracks/         Concepts and exercises: track / module / concept / code
tools/validate/         Content validator (reference solution passes, wrong solutions fail)
```

## Run it

Use WSL (Ubuntu) on Windows and keep the repo inside the WSL filesystem (for example `~/projects/nopelo`), not on OneDrive: `node_modules` is large and OneDrive syncing slows installs and file watching.

```bash
# once
curl -fsSL https://get.pnpm.io/install.sh | sh -
pnpm env use --global 22
curl -LsSf https://astral.sh/uv/install.sh | sh

# every time
pnpm install
pnpm dev            # http://localhost:3000
```

Open http://localhost:3000/learn/vectors-and-geometry/dot-product and press Run.

## Checks

```bash
pnpm typecheck      # TypeScript
pnpm test           # content schema tests
pnpm build          # production build
pnpm validate       # content: reference solutions pass, known-wrong solutions fail
```

## How code items work

Each code item is a folder with:

| File | Purpose |
| --- | --- |
| `problem.md` | Statement shown to the learner |
| `starter.py` | Starting code |
| `solution.py` | Reference solution (never sent to the browser) |
| `tests_sample.py` | Cases the browser runs on Run |
| `tests_hidden.py` | Cases only the server grader runs on Submit |
| `wrong/*.py` | Known-wrong solutions the validator must reject |

Sample and hidden tests are separate files so that a build step can never leak hidden tests to the browser.

## Not built yet

Monaco editor, the server grader (Submit), database, sign-in, and every screen except the dot product code view. See the implementation plan for the order.

The browser runner loads Pyodide from a CDN (`apps/web/public/runner/worker.js`). It has not been run in a browser yet.
