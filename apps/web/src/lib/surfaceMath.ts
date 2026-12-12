/** Two-variable surfaces for the gradient figure, with exact partial derivatives. */
export type SurfaceName = "bowl" | "valley" | "saddle";

type Surface = {
  label: string;
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  /** Width of one shaded band, so the bands read as level curves. */
  band: number;
};

export const SURFACES: Record<SurfaceName, Surface> = {
  bowl: { label: "f(x, y) = x² + y²", f: (x, y) => x * x + y * y, grad: (x, y) => [2 * x, 2 * y], band: 2 },
  valley: { label: "f(x, y) = x² + 4y²", f: (x, y) => x * x + 4 * y * y, grad: (x, y) => [2 * x, 8 * y], band: 4 },
  saddle: { label: "f(x, y) = x² − y²", f: (x, y) => x * x - y * y, grad: (x, y) => [2 * x, -2 * y], band: 2 },
};

export const LIMIT = 3;

export const clampPoint = (v: number) => Math.min(LIMIT - 0.2, Math.max(-LIMIT + 0.2, v));

/** One gradient-descent step of size `rate`: move against the gradient. */
export function stepDownhill(name: SurfaceName, x: number, y: number, rate = 0.1): [number, number] {
  const [gx, gy] = SURFACES[name].grad(x, y);
  return [clampPoint(x - rate * gx), clampPoint(y - rate * gy)];
}

/** Which shaded band a value falls in, as a non-negative parity (0 or 1). */
export const bandParity = (value: number, band: number) => ((Math.floor(value / band) % 2) + 2) % 2;
