/** One-dimensional curves for the gradient descent figure. */
export type DescentFn = "bowl" | "bumpy";

export const FUNS: Record<DescentFn, { f: (x: number) => number; df: (x: number) => number; lo: number; hi: number; top: number }> = {
  /** f(x) = x²: one minimum at 0. */
  bowl: { f: (x) => x * x, df: (x) => 2 * x, lo: -4, hi: 4, top: 16 },
  /** Two valleys: a deep one near x = −1.5 and a shallow one near x = 1.3. */
  bumpy: { f: (x) => 0.25 * x ** 4 - x * x + 0.5 * x, df: (x) => x ** 3 - 2 * x + 0.5, lo: -3, hi: 3, top: 6 },
};

/** One step of gradient descent. */
export function stepOnce(fn: DescentFn, x: number, lr: number): number {
  return x - lr * FUNS[fn].df(x);
}

/** The path of x after 0, 1, 2 … `steps` steps. Stops once x has run far off the chart. */
export function descend(fn: DescentFn, x0: number, lr: number, steps: number): number[] {
  const path = [x0];
  let x = x0;
  for (let i = 0; i < steps; i++) {
    x = stepOnce(fn, x, lr);
    path.push(x);
    if (!Number.isFinite(x) || Math.abs(x) > 1e6) break;
  }
  return path;
}

/** True when x is far outside the chart, so the run has blown up. */
export function diverged(fn: DescentFn, x: number): boolean {
  const { lo, hi } = FUNS[fn];
  return !Number.isFinite(x) || Math.abs(x) > 2 * Math.max(Math.abs(lo), Math.abs(hi));
}
