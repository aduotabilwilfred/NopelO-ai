# NopelO build log

Notes written as each part was built, oldest first. Early sections describe the app at that time, so some "not built yet" notes are out of date. For the current state, see the [README](../README.md).

A learning platform for beginners to advanced.

Practice-first platform for learning the maths and code behind machine learning. Requirements live in the PRD; the build plan is the NopelO implementation plan.

## Layout

```
apps/web/               Next.js app (App Router, TypeScript, Tailwind v4)
packages/theme/         Design tokens and component styles (tokens.css, components.css) ported from the design canvas, dark and light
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

## Database and sign-in

Accounts use Auth.js (email and password) on a Postgres database. Production uses Render Postgres.

```bash
cp apps/web/.env.example apps/web/.env.local   # then fill in DATABASE_URL and AUTH_SECRET
pnpm --filter @nopelo/web db:migrate           # creates the tables
pnpm dev
```

Change the schema in `apps/web/src/db/schema.ts`, then run `pnpm --filter @nopelo/web db:generate` and commit the new file in `apps/web/drizzle/`.

On Render, set `DATABASE_URL` (the Internal Database URL), `AUTH_SECRET` and `AUTH_URL` (the public site address) on the web service, and run `pnpm --filter @nopelo/web db:migrate` as the pre-deploy command.

Password reset: `/forgot-password` emails a one-hour, single-use link (only a hash of the token is stored; at most 3 requests per hour per account). A reset signs out every older session. Email goes through Resend: set `RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain you have verified with Resend). In development the email is printed to the server log.

Not built yet: email verification, rate limiting on sign-in, Google sign-in.

## Submit and the grader

Run (in the browser) uses sample tests only. Submit sends the code to the server, which grades it against sample and hidden tests and returns pass/fail per test. Hidden tests live in `tests_hidden.py` and are read only by `apps/web/src/lib/gradingContent.ts`.

- `services/grader/` runs one submission in a subprocess with time, memory and file-size limits and returns a redacted summary (no learner-written text, no expected values). Tests: `uv run pytest services/grader`.
- **Local development:** Submit calls the grader directly through `uv run`. This has no network isolation, so only run code you trust.
- **Production:** the web app never runs learner code. Set `GRADER_URL` and `GRADER_TOKEN`; without them Submit returns "grader unavailable". Deploy the grader with `modal deploy services/grader/modal_app.py` (see the file header). The Modal wrapper has not been deployed or tested yet.

Known limit: learner code and tests run in the same Python process, so a determined learner can tamper with their own grade. That matters once there are leaderboards; the fix is to run the tests in a second process.

## Learning side

- **Content layout:** `content/tracks/<track>/track.yaml` lists a track's modules and its concepts in teaching order; each concept lives in `content/tracks/<track>/<module>/<concept>/`. `pnpm test` checks that every listed concept exists, is valid, and comes after its prerequisites.
- **Pages:** `/learn` (six tracks), `/learn/<track>` (modules and concepts, with solved ticks), `/learn/<track>/<concept>` (editor, Run, Submit, earlier attempts), `/dashboard` (XP, concepts solved, acceptance rate, what to do next).
- **Progress** comes from the `submissions` table: a concept is solved once any submission for it is accepted. XP is 10, 20 or 30 for easy, medium or hard, earned once per concept. There are no timers and no speed bonus.
- **Editor:** CodeMirror 6, themed from the design tokens. Chosen over Monaco because it is far smaller and works well on phones and slow connections. Drafts are saved in the browser only.

## Design canvas coverage

Built to match the canvas: by-hand and quiz exercises (grids, multiple choice, numeric and spot-the-bug), header and app shell, landing page, sign-in, sign-up, forgot and reset password, dashboard, roadmap and track pages, and the code workspace (task and attempts panels, editor, Run and Submit).

Left out because the feature behind them is not built yet: Google and GitHub sign-in, "keep me signed in", the search bar, streaks, daily problem, the Discuss and Problems pages, the AI tutor panel, hints, editorials, the visualizer drawer, onboarding, settings, pricing and checkout, and the other exercise types.

## Exercises: by hand and quiz

Each concept can carry a `by_hand` item (`by_hand/by_hand.yaml`) and a `quiz` item (`quiz/quiz.yaml`) next to its code item; the formats are in `packages/content-schema`. Answers and explanations are read only on the server and graded by `POST /api/exercise`, so the browser never receives them. Signed-out visitors can try both and get the same feedback, but nothing is saved. Signed-in results go to `exercise_attempts`. A by-hand step is done when every blank is right; a quiz step is done at three quarters correct. The step tabs show a tick on each finished step.

XP still comes from accepted code submissions only. Not built yet: the derivation type, hints, and mastery percentages.

## Explainers: the "See it" step

A concept can carry an `explainer` item (`explainer/explainer.yaml`): an ordered list of blocks, each `text` (heading, paragraphs, optional formula), `vectors` (an interactive 2-D figure), `facts` (two to four short cards) or `code` (a NumPy snippet). The `vectors` figure has four variants: `dot`, `cosine`, `length` and `unit`. The learner drags the round tips, or focuses one and uses the arrow keys, and the readouts follow. The maths is in `apps/web/src/lib/vectorMath.ts` and has unit tests. Explainers contain no answers, so they are sent to the browser as they are, and the page is `/learn/[track]/[concept]/explain`. Opening it as a signed-in learner records the step once (`kind = explainer`) and puts a tick on the Explain tab; there is no score. All four concepts in Vectors and norms have one. Only the vectors figure exists so far; other tracks will need their own figures.

## Shape puzzles and the matrices module

A concept can carry a `shape` item (`shape/shape.yaml`): follow a value through a few NumPy steps and type the shape after each one. The first step is `given`, and a step to solve has an `explain` line that is sent back only after a wrong check. Shapes are hidden from the browser (it receives the number of boxes per step), graded by `POST /api/exercise` with `kind: "shape"`, and a step is done when every step is right. The tab is called "Shapes", and typing a comma jumps to the next box.

The explainer has a second figure, `matrix`: drag the two columns of a 2 by 2 matrix and watch the unit square, `Ax` and the determinant change. The maths is in `lib/vectorMath.ts`.

Linear algebra now has a first module, "Matrices and products", with nine concepts: matrix shapes and indexing, transpose, building an identity matrix, trace, the matrix-vector product, matrix multiplication, determinant, inverse and orthogonality. Each has an explainer, a by-hand step, a code exercise and a quiz; transpose, the matrix-vector product and matrix multiplication also have shape puzzles. The determinant and inverse stop at 3 by 3 and 2 by 2, and orthogonality covers orthogonal matrices; 

A second module, "Spaces and decompositions", adds rank (Gaussian elimination), projection, eigenvalues of a 2 by 2 (from the trace and determinant), checking an eigenvector, and singular values of a 2 by 2. The matrix figure has an eigenvector mode (`dragX: true`): the matrix is fixed and the learner drags x until Ax lines up with it. Everything stops at 2 by 2; there is no general eigen-solver, no SVD vectors and no Gram-Schmidt yet. Prerequisites must sit earlier in the same track, so the matrix-vector product lists matrix shapes and transpose, not the dot product from track 1.

## Sign-in lockout, 404 and error screens

- **Lockout.** Failed sign-ins are recorded in `login_attempts` (migration `0004`). 8 wrong passwords for one email, or 40 from one IP, inside 15 minutes blocks further attempts, even with the right password, with a message pointing to password reset. A successful sign-in clears that email's failures. The IP comes from `x-forwarded-for`, so the host must set it (Render does).
- **Track and dashboard links** open a concept at its first step (Explain where it exists) instead of the code step.
- **`not-found.tsx` / `error.tsx`** are the 404 and "Something went wrong" screens from the design canvas. The 404 concept search box is not built yet.
- Not done: email verification.

## Calculus: limits and derivatives

The Calculus track is live with its first module, six concepts: average rate of change, limits, the derivative, derivative rules, exp/log/sigmoid derivatives, and higher-order derivatives. Each has an explainer, a by-hand grid, a graded code exercise with hidden tests and wrong solutions, and a quiz.

- **New explainer figure** `{type: "curve", fn, x, h}`: drag a point along `square`, `cube`, `sin`, `exp`, `sigmoid` or `log`, and shrink the step `h` to watch the secant line turn into the tangent. The maths lives in `lib/curveMath.ts`.
- **Numerical, not symbolic.** Exercises differentiate by finite differences, or polynomials by coefficient lists. There is no symbolic algebra.
- Next: module 2 (partial derivatives, gradient, chain rule in several variables, Jacobian, Hessian, gradient checking).

## Calculus: multivariable and gradients

The second Calculus module has six concepts: partial derivatives, the gradient, the Jacobian, the chain rule for vectors (a vector-Jacobian product, which is backpropagation), the Hessian, and gradient checking. The Jacobian and chain-rule concepts also have shape puzzles.

- **New explainer figure** `{type: "contour", fn, x, y}`: a top-down view of `bowl`, `valley` or `saddle` with shaded level bands, a draggable point, the gradient and downhill arrows, and a "Step downhill" button for gradient descent. The maths is in `lib/surfaceMath.ts`.
- Exercises take a function of a 1-D NumPy array and use central differences. The Hessian uses the four-point formula.
- This finishes the planned v1 Calculus track (12 concepts).

## Probability and statistics: probability basics

The Probability and statistics track is live with its first module, six concepts: events and counting, conditional probability, Bayes' theorem, independence, expected value and variance, and the law of large numbers.

- **New figures.** `{type: "bayes", prior, sensitivity, falsePositive}` shows 1000 people as dots, coloured by health and test result, with three sliders and the live P(sick | positive). `{type: "sampling", kind: "coin"|"die", seed}` rolls with a seeded generator (`lib/probMath.ts`) so the same seed always gives the same run.
- Exercises that involve randomness use a fixed seed, so grading is deterministic.
- Next: module 2 (binomial, normal, standardising data, covariance and correlation, maximum likelihood, entropy and cross-entropy).

## Probability and statistics: distributions and statistics

The second Probability module has six concepts: the binomial distribution, the normal distribution, standardising data, covariance and correlation, maximum likelihood, and entropy and cross-entropy. Standardising and correlation also have shape puzzles (axis and broadcasting, then centre, transpose and matmul).

- **New figure** `{type: "distribution", kind: "binomial"|"normal"|"likelihood", n, p, mu, sigma, heads}`: binomial bars with sliders for n and p; a bell curve with sliders for the mean, spread and a probe point (z-score, density, cumulative probability); and the likelihood of a fixed coin data set as p slides. The maths is in `lib/distMath.ts`.
- Exercises use the population standard deviation (divide by n) throughout, which is the maximum likelihood choice. The binomial exercise works in logs so large n does not overflow.
- Next: the Optimisation track.

## Optimisation: gradient descent basics

The Optimisation track is live with its first module, six concepts: gradient descent, the learning rate, loss functions (Huber), fitting a line by gradient descent, mini-batch SGD, and local minima and saddle points.

- **New figure** `{type: "descent", fn: "bowl"|"bumpy", x, lr}`: a point on a one-dimensional curve with Step, Run 10 and Reset buttons and sliders for the learning rate and the start. `bowl` is f(x) = x² (try a rate of 1, then 1.2). `bumpy` has two valleys, so the start decides where you end. The maths is in `lib/descentMath.ts`.
- Exercises are deterministic: shuffling uses `np.random.default_rng(seed)`, and the line fit is checked against `np.polyfit`.
- The saddle-point exercise returns a count (downhill-curving directions) because the test helper compares numbers only.
- Next: module 2 (momentum, RMSProp, Adam, learning-rate schedules, gradient clipping, weight decay).

## Optimisation: better optimisers

The second Optimisation module has six concepts: momentum, RMSProp, Adam, learning-rate schedules (warm-up and cosine decay), gradient clipping, and weight decay (a ridge loss and its gradient). This finishes the planned v1 Optimisation track (12 concepts).

- **New figure** `{type: "optimisers", lr, beta}`: gradient descent, momentum and Adam race down the same narrow valley f(x, y) = ½(x² + 10y²) from the same start, with sliders for the learning rate and β and a loss readout for each. The default rate is small (0.03) because at 0.1 plain descent is already near-optimal on this valley. The maths is in `lib/optimMath.ts`.
- Exercises that return several arrays (RMSProp, Adam, ridge) return tuples, and the tests unpack them.
- Next: the Transformers and LLMs track.

## Transformers and LLMs: attention from scratch

The Transformers and LLMs track is live with its first module, six concepts: tokens and byte-pair encoding, embeddings, softmax and temperature, scaled dot-product scores, self-attention, and causal masking. Scaled dot-product scores has a shape puzzle that follows a sentence through Kᵀ, Q Kᵀ, the scale and the softmax. All six tracks are now live.

- **New figure** `{type: "attention", tokens, seed, causal}`: a heatmap of a small fixed self-attention layer over up to 8 tokens. Click a word to inspect its row, and toggle the causal mask. The weights come from seeded random query and key maps (`lib/attnMath.ts`), so they show the mechanism, not real language.
- Exercises that return more than one thing (`self_attention` returns `(out, weights)`) return tuples, and the tests unpack them. The BPE exercise works on plain integer lists.
- **Hydration fix.** Chart coordinates in the figures are now rounded (`r2`), because Node and Chrome print the last digit of some `exp`/`pow` results differently, which made React log a hydration mismatch (the dev "1 Issue" badge) on seven figure pages. A scan of all 60 explain pages is clean.
- Next: module 2, building a transformer (below).

## Transformers and LLMs: building a transformer

The second Transformers module has six concepts: multi-head attention (with a shape puzzle), sinusoidal positional encodings, LayerNorm and residual connections, feed-forward layers and GELU, the full pre-norm transformer block, and sampling from a language model (temperature, top-k, top-p). All six tracks now have content. The curriculum stands at 70 concepts, short of the PRD's target of about 120.

- **New figure** `{type: "sampler", temperature, topK, topP}`: next-token probabilities for a fixed 8-word vocabulary. Sliders for temperature, top-k and top-p, and a Draw button that uses a seeded generator, so the same settings give the same draws. Logic lives in `apps/web/src/lib/samplerMath.ts` with unit tests.
- The block exercise is checked against a reference written in the tests, plus properties: zero weights return the input, the future cannot change the past, shape in equals shape out.
- Exercises returning several things (`split_heads` / `merge_heads`, `gelu` / `feed_forward`) expose both functions from one file.
- Next: hints and mastery (below), then a small trainable transformer.

## Hints and mastery

- **Mastery %** per concept, module and track. A concept's mastery is the weight of its finished steps over the weight of the steps it has: explainer 10, by hand 20, shape 10, code 40, quiz 20. A concept with no shape puzzle is not marked down for it. Module and track mastery are plain averages. `getMastery` computes everything for the catalog from two queries. Shown as bars on the track page and concept rows, and in the roadmap and dashboard rings. "Solved" counts are unchanged.
- **Hint ladder** on the code page (a new Hints tab). Level 1 (always open) is the Constraints list from the problem. Level 2 opens after one attempt that does not pass (a failed Submit in history, or a failed Run this visit) and lists the mistakes the hidden tests are built to catch, taken from the names of the `wrong/` files. Level 3 opens after two and points back to the explainer and by-hand step. Only file names are read, never the wrong or reference code, and no hint shows the answer. No timers.
- Pure logic (`conceptMastery`, `averageMastery`, `hintLevelsOpen`, `constraintsOf`, `humaniseMistake`) is in `progressMath.ts` with unit tests.
- Next: module 3 of Transformers, training a language model (below).

## Transformers and LLMs: training a language model

A third Transformers module closes the track with four concepts: language-model loss and perplexity (with the next-token shift), training a bigram model by gradient descent, generating text one token at a time, and a tiny GPT forward pass that assembles embeddings, positions, blocks, a final LayerNorm and a tied output layer. The curriculum is now 70 concepts across six tracks (the PRD target is about 120).

- No new figures: the generating-text page reuses the sampler, and the tiny-GPT page reuses the causal attention heatmap.
- The tiny-GPT starter ships the earlier `transformer_block` and `positional_encoding` as given helpers, so the exercise is the assembly, not a rewrite.
- Training is the bigram table only, with the gradient written out (softmax minus one-hot). Backpropagation through attention is not part of v1.
- Next: not planned.

## In-browser Python (self-hosted Pyodide)

Run executes sample tests in a Web Worker with Pyodide. Pyodide and NumPy are now served by the app itself from `/runner/pyodide/`, with no CDN. `apps/web/scripts/copy-runner.mjs` (run by `predev` and `prebuild`) copies the core files from the pinned `pyodide@0.29.5` npm package and the NumPy wheel from `apps/web/runner-assets/`, and checks the wheel's SHA-256 against Pyodide's lock file. The first visit to a code page downloads about 15 MB (less over the wire, since the files compress).

- Verified in Chrome: starts without any CDN request; failing, passing, erroring and syntax-error code are all reported; an infinite loop is stopped after 8 seconds and Python restarts; and all 70 reference solutions pass their sample tests in the browser.
- If Python cannot start, the page says so and Submit still works.
- Upgrading Pyodide: bump the `pyodide` version, then replace the NumPy wheel in `runner-assets/` with the one named in the package's `pyodide-lock.json` (it is in the release tarball on GitHub).
- Local setup: `pnpm install`, set `DATABASE_URL` and `AUTH_SECRET` in `apps/web/.env.local`, then `pnpm --filter ./apps/web dev`.

## Classical machine learning (new track 6)

A new track between Optimisation and Transformers (Transformers is now track 7). Module 1, regression and classification, has six concepts: linear regression (least squares with the intercept first), regression metrics (MSE, MAE, R²), logistic regression trained by gradient descent, classification metrics (accuracy, precision, recall, F1), ridge regression, and k-fold cross-validation. The curriculum is now 76 concepts across seven tracks.

- Prerequisites stay inside the track, so the order is linear regression, then everything else builds on it.
- Zero-denominator cases return 0 rather than `nan` (precision, recall, F1 and R² of a constant target), and the tests check that.
- No new figures in this module. Module 2 (k-nearest neighbours, k-means, PCA, decision-tree splits, naive Bayes, bias and variance) is planned and will add a clustering figure.
- Later versions of the app, not v1: CUDA and Triton kernel courses (decided with the owner).

## Plan toward the PRD target (about 120 concepts)

Planned after Classical ML, in this order: deep learning with an autograd engine, more LLM concepts (RoPE, RMSNorm, SwiGLU, KV cache, grouped-query attention, LoRA, DPO, mixture of experts), then NLP, reinforcement learning and computer vision, then more vectors and geometry. Pandas, NumPy and SQL sheets, untimed mock assessments and system-design problems are optional, pending a decision. PyTorch, JAX and GPU kernels are out of scope for v1.

## Sprint 25: Classical ML, module 2

Module `clustering-and-trees` (Neighbours, clusters and trees) adds six concepts: k-nearest neighbours, k-means (with an interactive clustering figure: step, run, and a k slider), PCA (eigenvectors of the covariance, with a fixed sign convention), Gini impurity and the best decision-tree split, Gaussian naive Bayes (log probabilities), and the bias and variance split of squared error. The curriculum is now 82 concepts across seven tracks. All six graded exercises were checked in the browser Run as well as by the validator.

## Sprint 26: Deep learning track, module 1

A new track, `deep-learning` (track 7; Transformers moves to 8). Module `neural-networks-from-scratch` has six concepts: a dense layer and its activations, the multi-layer perceptron forward pass, backpropagation through a layer (and ReLU), a tiny scalar autograd engine (a `Value` class with `backward()`), a full training loop for a one-hidden-layer network, and batch normalisation. The curriculum is now 88 concepts across eight tracks. More deep-learning concepts (convolutions, optimisers in a network, regularisation) are planned for a second module.

## Sprint 27: Deep learning track, module 2

Module `training-tricks-and-cnns` adds six concepts: weight initialisation (He, Xavier, LeCun), dropout (forward and backward), the Adam optimiser, 2-D convolution (with stride), max pooling (forward and backward), and softmax with cross-entropy loss. The curriculum is now 94 concepts across eight tracks.

## Sprint 28: Transformers, module 4 (modern LLM techniques)

Module `modern-llm-techniques` adds six concepts to the Transformers track: rotary position embeddings (RoPE), RMSNorm, the SwiGLU feed-forward block, the KV cache (checked against full causal attention), grouped-query attention, and LoRA (with parameter counts). The curriculum is now 100 concepts across eight tracks. DPO and mixture-of-experts are planned for a later module.

## Sprint 29: Reinforcement learning track, module 1

A new track, `reinforcement-learning` (track 9). Module `bandits-and-mdps` has six concepts: ε-greedy bandits with incremental averages, UCB exploration, discounted returns, policy evaluation (the Bellman equation as a linear system), value iteration, and the tabular Q-learning update. The curriculum is now 106 concepts across nine tracks. Policy gradients, actor-critic and a small gridworld figure are planned for module 2.

## Sprint 30: natural language processing

New track `natural-language-processing` (module `text-as-numbers`): bag of words, TF-IDF, cosine similarity of documents, a bigram language model, edit distance and naive Bayes for text. 112 concepts across ten tracks.

## Sprint 31: computer vision

New track `computer-vision` (module `images-as-arrays`): normalising an image, convolution output size, im2col, intersection over union, non-max suppression and flip-and-crop augmentation. 118 concepts across eleven tracks.

## Sprint 32: reinforcement learning, module 2

New module `policy-gradients` in the reinforcement-learning track: TD(0) update, SARSA update, the REINFORCE gradient, baselines and advantages, generalised advantage estimation and the PPO clipped objective. 124 concepts across eleven tracks.

## Sprint 33: geometry, module 2

New module `distances-and-projections` in the vectors-and-geometry track: pairwise Euclidean distances, Minkowski distance, projection, the angle between vectors, signed distance to a hyperplane and Gram-Schmidt. 130 concepts across eleven tracks.

## Sprint 34: Transformers module 5

New module `alignment-experts-decoding` in the Transformers and LLMs track: the DPO loss, top-k expert gating, a mixture-of-experts layer, the load-balancing loss, beam search and a warmup plus cosine learning-rate schedule. 136 concepts across eleven tracks.

## Sprint 35: diffusion models

New module `diffusion-models` in the deep-learning track: the noise schedule, the forward diffusion step, recovering the clean image, one DDPM step, one DDIM step and classifier-free guidance. 142 concepts across eleven tracks.

## Sprint 36: NumPy for data

New track `numpy-for-data` (module `array-wrangling`): standardising columns, group means, the IQR outlier rule, one-hot encoding, mean imputation and ranking with ties. 148 concepts across twelve tracks.

## Sprint 37: untimed mock assessments

New content type `content/assessments/<id>.yaml`: questions (multiple choice, numeric, spot-the-bug) drawn across concepts, each naming the concept it tests. Pages at `/learn/mocks` and `/learn/mocks/<id>`; the whole set is graded on the server in one request (`/api/assessment`), so answers never reach the browser before submitting. The results list the concepts to revisit. No timers. Three mocks ship: maths foundations, training and optimisation, and language and vision. The validator checks that every question names a real concept.

## Sprint 38: Problems page

`/problems` (from the "Explorer" artboard): a list of all 148 coding problems with a daily problem, search, track / difficulty / status filters (server-rendered, so links are shareable), paging, acceptance rate per problem, solved-by-difficulty counts and a "Pick one for me" button (`/problems/random`). Not yet built: streaks, XP card, Pro badges, tutor search and study lists.

## Sprint 39: Settings and onboarding

- `/settings` (from the "Settings" artboard): profile (name, country, goal), plan note, appearance (theme, code size, reduced motion, kept in this browser), data export as JSON, and account deletion confirmed by password. Notifications, billing actions and the student discount are not built: they need email and payments.
- `/onboarding`, `/onboarding/placement`, `/onboarding/result`: goal, an 8-question untimed placement check (`content/assessments/placement.yaml`, hidden from the mocks list) and a suggested starting track. Nothing is marked as done. The dashboard offers the check until setup is finished or skipped.
- Migration `0005_profile_onboarding` adds optional profile columns to `users`.

## Sprint 91: ML system design track (module 1)

New Pro track `ml-system-design` (track 13), module `sizing-and-serving`, six concepts, each with explainer, by-hand grid, graded code and quiz: QPS and replica count (Little's law), model memory and KV cache, latency percentiles and fan-out tail, dynamic batching, cache hit rate with an LRU, and cost per 1,000 requests. Content only: no migration. Modules 2 (retrieval and ranking) and 3 (data and evaluation in production) are planned next.

## Sprint 92: ML system design, module 2

Module `retrieval-and-ranking` added to `ml-system-design`: top-k retrieval, approximate search with random hyperplanes, two-tower scoring with an in-batch softmax, recall and NDCG at k, the candidate-to-ranking funnel, and negative sampling. Content only, no migration.

## Sprint 93: ML system design, module 3

Module `data-and-evaluation-in-production` added, which completes the track at 18 concepts: train-serve skew, drift score with PSI, A/B test sample size, calibration error (ECE), feature hashing (FNV-1a), and online metric monitoring with an EWMA alert. Content only, no migration.

## Sprint 95: spaced review

Solved concepts come back for a one-question review after 1, 3, 7, 21 and 60 days. A wrong answer restarts the schedule at one day. The dashboard shows how many are due and `/review` runs a session of up to 8, using each concept's existing quiz (a different question on different days). Graded on the server. Migration 0019 adds `review_state`; it is included in the data export and deleted with the account.

## Sprint 96: debugging drills

New Pro track `debugging-drills` (track 14) with two modules of six drills: `training-loops` (a gradient that never resets, a flipped bias gradient, cross-entropy that returns nan, shuffled inputs with unshuffled labels, a summed instead of averaged gradient, a warmup and cosine schedule with off-by-ones) and `data-and-evaluation` (a scaler fit on test data, swapped precision and recall, a feature built from the future, softmax over the wrong axis, dropout at evaluation time, batch norm over the wrong axis). Each drill is an ordinary concept: a symptom explainer, a runnable but buggy starter, behaviour-based hidden tests, and a quiz. Content only, no migration.

## Sprint 97: capstone, build a tiny GPT

New Pro track `build-a-tiny-gpt` (order 15, `kind: capstone`): twelve graded steps that end in one NumPy file with a tokenizer, attention, a hand-written backward pass, AdamW and a sampler. The hidden tests of the last step train the learner's model and check its perplexity and the words it writes.

- `kind: capstone` in `track.yaml` turns on two rules (`src/lib/capstone.ts`, `capstoneMath.ts`). Steps open in order, enforced in the page, `/api/submit` and `/api/editorial`. Each step's starter is the learner's latest accepted code from the step before, plus the new stubs from `starter.py`. An assisted pass opens the next step but does not count as solved.
- In the content, `solution.py` and every file in `wrong/` hold the whole file up to that step. `starter.py` holds only the new functions.
- The track page shows the build so far and downloads it as `my_gpt.py`. Once finished, the file also gets a command line: `python my_gpt.py your_text.txt`.
- Certificates now name only the parts every concept in the track has, and call the capstone a project.
- The code size limit is 40,000 characters (web, `grade.py` and `modal_app.py`), so the grader must be redeployed if it is already live. No migration.

## Sprint 98: interview practice

`/interview` builds an interview for one learner: three coding problems and five quick questions from the tracks open to them. No hints, no tutor, no timer, one final answer each, and a report at the end.

- `src/lib/interviewMath.ts` holds the rules: problems the learner has never met come first, then the closest difficulty, then a different track. When debugging drills are open and the focus is wider than one track, the middle problem is a drill. Later interviews avoid what earlier ones showed. Capstone steps are never used.
- Migration `0020_interviews.sql` adds `interviews` (one open per learner) and `interview_answers` (one row per item, so an answer cannot be changed). The API takes items in order and never says whether an answer was right before the report.
- Code answers are also stored as normal submissions, so they count toward progress and certificates. A missed question on a concept the learner had solved goes back to the start of spaced review.
- Free learners can use it on the free tracks. The data export includes interviews.
- Fix: the daily problem no longer picks a capstone step.

## Sprint 99: paper to code

New Pro track `paper-to-code` (track 15, two modules of six): knowledge distillation, focal loss, mixup, SimCLR's loss, SAM, Lion, ALiBi, linear attention, speculative decoding, VQ-VAE, flow matching and GRPO. The capstone moves to order 16, so it stays last.

- `concept.yaml` can name a `paper` (title, authors, year, https url). The explainer and the code page then show a card that credits and links it. All lesson text is ours: never paste text or figures from a paper.
- New explainer block `notation`: a paper's symbols and what each one means.
- Each lesson has the idea, the method in the paper's notation, the notation table and an "Easy to miss" section. The hidden tests aim at those easy-to-miss details.
- Content and UI only, no migration.
