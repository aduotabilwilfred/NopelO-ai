/** Pure helpers for capstone tracks, where every step continues from the learner's own code of the step before. */

type StepRef = { id: string; title: string };

/** Top-level `def` blocks of a stub, by name, in order. */
export function functionsIn(source: string): { name: string; body: string }[] {
  const out: { name: string; body: string }[] = [];
  for (const chunk of source.split(/^(?=def )/m)) {
    const name = /^def\s+([A-Za-z_]\w*)/.exec(chunk)?.[1];
    if (name) out.push({ name, body: chunk.trimEnd() });
  }
  return out;
}

/**
 * The starter for a step: the learner's accepted code so far, then the new functions to write.
 * A function they have already defined is left alone, so writing ahead never gets overwritten by an empty stub.
 */
export function carryForward(previous: string, stub: string, title: string): string {
  const have = new Set(functionsIn(previous.replace(/\r\n/g, "\n")).map((f) => f.name));
  const missing = functionsIn(stub).filter((f) => !have.has(f.name));
  const base = previous.trimEnd();
  if (missing.length === 0) return `${base}\n`;
  return `${base}\n\n\n# ---- ${title} ----\n${missing.map((f) => f.body).join("\n\n\n")}\n`;
}

/** Steps open in order: the first is always open, every other one needs a pass on the step before it. */
export function capstoneGate(steps: StepRef[], passed: ReadonlySet<string>, id: string): { index: number; needs: StepRef | null } | null {
  const index = steps.findIndex((s) => s.id === id);
  if (index < 0) return null;
  const before = steps.slice(0, index).find((s) => !passed.has(s.id));
  return { index, needs: before ?? null };
}

/** Appended to the finished file on download, so `python my_gpt.py some_text.txt` trains on the learner's own text. */
export const RUN_BLOCK = `

# ---- Run it: python my_gpt.py your_text.txt ----
if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        sys.exit("usage: python my_gpt.py your_text.txt [steps]")
    text = open(sys.argv[1], encoding="utf-8").read()
    steps = int(sys.argv[2]) if len(sys.argv) > 2 else 2000
    vocab = build_vocab(text)
    data = encode(text, vocab)
    rng = np.random.default_rng(0)
    cfg = dict(vocab=len(vocab), block=64, dim=64, heads=4, layers=2)
    params = init_params(cfg, rng)
    for done in range(0, steps, 100):
        losses = train(params, cfg, data, min(100, steps - done), 32, 0.003, rng)
        print(f"step {done + len(losses)}: loss {np.mean(losses):.3f}")
    print(decode(generate(params, cfg, data[:1], 400, rng, temperature=0.8), vocab))
`;

export function downloadableFile(code: string, finished: boolean): string {
  const base = code.trimEnd();
  return finished && !base.includes("__main__") ? `${base}\n${RUN_BLOCK}` : `${base}\n`;
}
