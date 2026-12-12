import { mulberry32 } from "./probMath";

/** A tiny, fixed self-attention layer for the heatmap figure: 4-number token vectors and random (but seeded) query and key maps. */
const D = 4;

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** The same word always gets the same vector. */
export function tokenVector(token: string, seed: number): number[] {
  const rand = mulberry32((hashString(token.toLowerCase()) + seed * 1013) >>> 0);
  return Array.from({ length: D }, () => (rand() * 2 - 1) * 1.5);
}

function matrix(seed: number, salt: number): number[][] {
  const rand = mulberry32(seed * 7919 + salt);
  return Array.from({ length: D }, () => Array.from({ length: D }, () => (rand() * 2 - 1) * 1.2));
}

const times = (v: number[], M: number[][]) => M[0].map((_, j) => v.reduce((s, x, i) => s + x * M[i][j], 0));

export function softmaxRow(row: number[]): number[] {
  const m = Math.max(...row);
  const e = row.map((x) => Math.exp(x - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

/** weights[i][j] = how much token i attends to token j. Every row adds up to 1. */
export function attentionWeights(tokens: string[], seed: number, causal: boolean): number[][] {
  const Wq = matrix(seed, 1), Wk = matrix(seed, 2);
  const X = tokens.map((t) => tokenVector(t, seed));
  const Q = X.map((x) => times(x, Wq)), K = X.map((x) => times(x, Wk));
  return Q.map((q, i) => {
    const scores = K.map((k, j) => (causal && j > i ? -Infinity : q.reduce((s, v, c) => s + v * k[c], 0) / Math.sqrt(D)));
    return softmaxRow(scores);
  });
}
