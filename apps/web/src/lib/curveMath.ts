/** The curves used by the calculus figures, with their exact derivatives. */
export type CurveName = "square" | "cube" | "sin" | "exp" | "sigmoid" | "log";

type Curve = {
  label: string;
  f: (x: number) => number;
  df: (x: number) => number;
  /** Visible window. */
  xr: [number, number];
  yr: [number, number];
};

const sig = (x: number) => 1 / (1 + Math.exp(-x));

export const CURVES: Record<CurveName, Curve> = {
  square: { label: "f(x) = x²", f: (x) => x * x, df: (x) => 2 * x, xr: [-3, 3], yr: [-1, 9] },
  cube: { label: "f(x) = x³", f: (x) => x ** 3, df: (x) => 3 * x * x, xr: [-2, 2], yr: [-8, 8] },
  sin: { label: "f(x) = sin x", f: Math.sin, df: Math.cos, xr: [-3.5, 3.5], yr: [-1.5, 1.5] },
  exp: { label: "f(x) = eˣ", f: Math.exp, df: Math.exp, xr: [-3, 2], yr: [-1, 8] },
  sigmoid: { label: "f(x) = 1 / (1 + e⁻ˣ)", f: sig, df: (x) => sig(x) * (1 - sig(x)), xr: [-6, 6], yr: [-0.2, 1.2] },
  log: { label: "f(x) = ln x", f: Math.log, df: (x) => 1 / x, xr: [0.1, 6], yr: [-3, 2.5] },
};

/** Slope of the straight line through (x, f(x)) and (x + h, f(x + h)). */
export const secantSlope = (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x)) / h;

/** Keep x inside the window, and away from the edge where the secant leaves the picture. */
export const clampX = (name: CurveName, x: number) => {
  const [lo, hi] = CURVES[name].xr;
  return Math.min(hi - 0.05, Math.max(lo + 0.05, x));
};
