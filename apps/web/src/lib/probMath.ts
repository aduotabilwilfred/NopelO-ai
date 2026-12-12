/** Maths behind the probability figures. */

export type BayesCounts = { sick: number; truePos: number; falseNeg: number; falsePos: number; trueNeg: number };

/** Split `total` people into the four test outcomes, using whole people. */
export function bayesCounts(total: number, prior: number, sensitivity: number, falsePositive: number): BayesCounts {
  const sick = Math.round(total * prior);
  const healthy = total - sick;
  const truePos = Math.round(sick * sensitivity);
  const falsePos = Math.round(healthy * falsePositive);
  return { sick, truePos, falseNeg: sick - truePos, falsePos, trueNeg: healthy - falsePos };
}

/** Of everyone who tests positive, the share who are really sick. Null when nobody tests positive. */
export const posteriorFromCounts = (c: BayesCounts) => (c.truePos + c.falsePos === 0 ? null : c.truePos / (c.truePos + c.falsePos));

/** Small seeded random number generator: the same seed always gives the same sequence in [0, 1). */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type SampleKind = "coin" | "die";
export const TRUE_MEAN: Record<SampleKind, number> = { coin: 0.5, die: 3.5 };

export const draw = (kind: SampleKind, rand: () => number) => (kind === "coin" ? (rand() < 0.5 ? 1 : 0) : 1 + Math.floor(rand() * 6));

/** Running mean after each sample. */
export function runningMeans(samples: number[]) {
  let sum = 0;
  return samples.map((v, i) => (sum += v) / (i + 1));
}
