import { mulberry32 } from "./probMath";

/** A made-up next-token distribution after “the cat sat on the …”. */
export const VOCAB = ["mat", "floor", "sofa", "roof", "moon", "banana", "the", "."];
export const LOGITS = [3.2, 2.4, 2.0, 1.1, 0.2, -0.5, -1.0, -2.0];

export function softmax(z: number[]): number[] {
  const m = Math.max(...z);
  const e = z.map((x) => Math.exp(x - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

/** Order of token indices from most to least likely. Ties keep the lower index first. */
export function order(p: number[]): number[] {
  return p.map((_, i) => i).sort((a, b) => p[b] - p[a] || a - b);
}

/** The probabilities after temperature, top-k and top-p. Tokens that are cut get exactly 0, and the rest add up to 1. */
export function processed(logits: number[], temperature: number, topK: number, topP: number): number[] {
  const p = softmax(logits.map((x) => x / temperature));
  const idx = order(p);
  const keep = new Set<number>();
  const kLimit = topK > 0 ? Math.min(topK, p.length) : p.length;
  let cum = 0;
  for (let r = 0; r < kLimit; r++) {
    keep.add(idx[r]);
    cum += p[idx[r]];
    if (cum >= topP) break;
  }
  const kept = p.map((v, i) => (keep.has(i) ? v : 0));
  const total = kept.reduce((a, b) => a + b, 0);
  return kept.map((v) => v / total);
}

/** Draw one token with a seeded generator. The same seed and draw number always give the same token. */
export function draw(probs: number[], seed: number, n: number): number {
  const u = mulberry32(seed * 100003 + n)();
  let c = 0;
  for (let i = 0; i < probs.length; i++) {
    c += probs[i];
    if (u < c) return i;
  }
  return probs.length - 1;
}

export const entropyBits = (p: number[]) => -p.reduce((s, v) => (v > 0 ? s + v * Math.log2(v) : s), 0);
