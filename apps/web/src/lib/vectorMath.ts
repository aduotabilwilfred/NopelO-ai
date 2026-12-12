/** The 2-D vector maths behind the explainer figures. Pure functions, so they are easy to test. */
export type Vec = { x: number; y: number };

export const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
export const norm = (a: Vec) => Math.hypot(a.x, a.y);

/** Cosine of the angle between two vectors. 0 when either has no length, so the page never shows NaN. */
export function cosine(a: Vec, b: Vec): number {
  const d = norm(a) * norm(b);
  return d === 0 ? 0 : Math.max(-1, Math.min(1, dot(a, b) / d));
}

export const angleDeg = (a: Vec, b: Vec) => (Math.acos(cosine(a, b)) * 180) / Math.PI;

/** The point on the line through the origin and `a` that is closest to `b`. */
export function project(b: Vec, a: Vec): Vec {
  const k = norm(a) === 0 ? 0 : dot(b, a) / (a.x * a.x + a.y * a.y);
  return { x: k * a.x, y: k * a.y };
}

/** The vector with the same direction and length 1, or null for the zero vector. */
export function unit(a: Vec): Vec | null {
  const n = norm(a);
  return n === 0 ? null : { x: a.x / n, y: a.y / n };
}

export const X_RANGE = [-2, 9] as const;
export const Y_RANGE = [-1, 7] as const;

/** Round to the grid (half steps when snapping, tenths otherwise) and keep inside the plane. */
export function place(p: Vec, snap: boolean): Vec {
  const q = snap ? 2 : 10;
  const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.max(lo, Math.min(hi, Math.round(v * q) / q));
  return { x: clamp(p.x, X_RANGE), y: clamp(p.y, Y_RANGE) };
}

/** The matrix [[a, b], [c, d]] has columns (a, c) and (b, d). Applying it to x gives x1 * column1 + x2 * column2. */
export function applyMatrix(c1: Vec, c2: Vec, x: Vec): Vec {
  return { x: x.x * c1.x + x.y * c2.x, y: x.x * c1.y + x.y * c2.y };
}

/** Signed area of the image of the unit square, which is the determinant. */
export const determinant = (c1: Vec, c2: Vec) => c1.x * c2.y - c2.x * c1.y;

