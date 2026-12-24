# NopelO

[![CI](https://github.com/aduotabilwilfred/NopelO-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/aduotabilwilfred/NopelO-ai/actions/workflows/ci.yml)

**Learn the maths and code behind machine learning by building it yourself.**

NopelO teaches ML from first principles. Each concept is something you explore, work through by hand, code in Python and get graded on. It starts with vectors and ends with a small GPT written in NumPy.

> **Status:** in development, not deployed yet. It runs locally. Email, payments, the production grader and the AI tutor still need their live services connected and tested.

## What's in it

- **202 concepts across 16 tracks**, each with a graded Python exercise: linear algebra, calculus, probability, optimisation, classical ML, deep learning, transformers, computer vision, NLP, reinforcement learning, ML system design and more
- **Interactive explainers** where you drag vectors, step through gradient descent or inspect attention weights
- **Python in the browser**, using Pyodide in a Web Worker, so sample tests run without a server
- **Hidden-test grading** on the server, with time, memory and file-size limits
- **Ways to practise:** by-hand steps, quizzes, shape puzzles, debugging drills, mock assessments, interview practice and spaced review
- **A capstone** that builds a tiny GPT in twelve graded steps, including a hand-written backward pass
- **Accounts and progress:** sign-in, XP, mastery, certificates, discussions, and Free and Pro plans

## Built with

| Part | Tools |
| --- | --- |
| Web app | Next.js, React, TypeScript, Tailwind CSS |
| Editor and browser Python | CodeMirror 6, Pyodide |
| Data and sign-in | PostgreSQL, Drizzle ORM, Auth.js |
| Grader | Python, with a Modal wrapper for production |
| Services | Paystack (payments), Resend (email) |
| Checks | Vitest, pytest, GitHub Actions |

## How it works

```mermaid
flowchart LR
  L[Learner's code] -->|Run| W[Web Worker with Pyodide]
  W --> S[Sample tests]
  L -->|Submit| A[Next.js API]
  A --> G[Python grader]
  G --> H[Sample and hidden tests]
  H --> D[(PostgreSQL: results and progress)]
```

**Run** gives quick feedback in the browser. **Submit** grades on the server, and the app never sends hidden tests to the browser.

## Run it locally

You need Node.js 22 or later, [pnpm](https://pnpm.io/installation), [uv](https://docs.astral.sh/uv/) and a PostgreSQL database. On Windows, use WSL and keep the repo inside the WSL filesystem.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # set DATABASE_URL and AUTH_SECRET
pnpm --filter @nopelo/web db:migrate
pnpm dev                                       # http://localhost:3000
```

Payments, email and the tutor are optional locally. Without an email key, messages are printed to the server log.

The local grader has no network isolation, so only submit code you trust.

## Checks

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm validate                   # reference solutions pass, known-wrong ones fail
uv run pytest services/grader
```

All five run on every pull request.

## Project layout

```text
apps/web/                 Next.js app and API
content/                  Tracks, assessments and study lists
packages/content-schema/  Zod schemas for the content
packages/runner/          Python test harness for the browser and grader
packages/theme/           Design tokens and component styles
services/grader/          Grades one submission in a limited subprocess
tools/validate/           Content validator
docs/                     Setup guide, launch checklist and build log
```

Each code exercise is a folder with a problem, starter code, a reference solution, sample and hidden tests, and known-wrong solutions that the tests must reject.

## Known limits

- Learner code and its tests share one Python process, so a determined learner could tamper with their own grade.
- The production grader hasn't been proven against the live service yet.

More detail: [launch setup](docs/LAUNCH-SETUP.md) · [launch checklist](docs/LAUNCH-CHECKLIST.md) · [build log](docs/BUILD-LOG.md)

---

Designed and built by [Wilfred Adu Otabil](https://github.com/aduotabilwilfred), a Computer Science student at the University of Ghana, using AI coding tools.
