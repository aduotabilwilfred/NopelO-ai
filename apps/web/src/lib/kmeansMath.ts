/** Maths behind the k-means figure. Same rules as the graded exercise: first k points start as centroids, ties go to the lower index. */
import { mulberry32 } from "./probMath";

export type Pt = [number, number];

const CENTRES: Pt[] = [[-2.2, -1.6], [2.0, -1.2], [0.1, 2.3]];

/** 60 points in three loose blobs, shuffled, from a seed. Rounded so every platform prints the same numbers. */
export function makePoints(seed: number): Pt[] {
  const rand = mulberry32(seed * 7919 + 13);
  const noise = () => (rand() + rand() + rand() + rand() - 2) * 0.9; // roughly bell-shaped, spread about 0.5
  const pts: Pt[] = [];
  for (let i = 0; i < 60; i++) {
    const c = CENTRES[i % 3]!;
    pts.push([Math.round((c[0] + noise()) * 100) / 100, Math.round((c[1] + noise()) * 100) / 100]);
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pts[i], pts[j]] = [pts[j]!, pts[i]!];
  }
  return pts;
}

const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** Index of the nearest centroid for each point. Ties go to the lower index. */
export function assign(points: Pt[], centroids: Pt[]): number[] {
  return points.map((p) => {
    let best = 0;
    for (let c = 1; c < centroids.length; c++) if (d2(p, centroids[c]!) < d2(p, centroids[best]!)) best = c;
    return best;
  });
}

/** The mean of each cluster. A cluster with no points keeps its old centroid. */
export function update(points: Pt[], labels: number[], old: Pt[]): Pt[] {
  return old.map((o, c) => {
    let n = 0, sx = 0, sy = 0;
    points.forEach((p, i) => {
      if (labels[i] === c) { n++; sx += p[0]; sy += p[1]; }
    });
    return n === 0 ? o : [sx / n, sy / n];
  });
}

export type KMeansState = { centroids: Pt[]; labels: number[]; reassigned: number; inertia: number };

/** The state after `iterations` rounds of assign-then-update, starting from the first k points. */
export function runKMeans(points: Pt[], k: number, iterations: number): KMeansState {
  let centroids: Pt[] = points.slice(0, k).map((p) => [p[0], p[1]]);
  let previous = assign(points, centroids);
  for (let i = 0; i < iterations; i++) {
    centroids = update(points, previous, centroids);
    const next = assign(points, centroids);
    if (i === iterations - 1) {
      const reassigned = next.reduce((n, l, j) => n + (l !== previous[j] ? 1 : 0), 0);
      return { centroids, labels: next, reassigned, inertia: inertia(points, next, centroids) };
    }
    previous = next;
  }
  return { centroids, labels: previous, reassigned: 0, inertia: inertia(points, previous, centroids) };
}

/** Sum of squared distances from each point to its centroid. */
export function inertia(points: Pt[], labels: number[], centroids: Pt[]): number {
  return points.reduce((s, p, i) => s + d2(p, centroids[labels[i]!]!), 0);
}
