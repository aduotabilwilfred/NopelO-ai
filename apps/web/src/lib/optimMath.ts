/** A long narrow valley, f(x, y) = ½(x² + 10y²), for comparing optimisers. */
export type Opt = "gd" | "momentum" | "adam";
export type Pt = [number, number];

export const START: Pt = [-4, 1.5];
export const loss = (p: Pt) => 0.5 * (p[0] * p[0] + 10 * p[1] * p[1]);
export const grad = (p: Pt): Pt => [p[0], 10 * p[1]];

/** Positions after 0, 1, … `steps` steps of the chosen optimiser. Stops early if the run blows up. */
export function simulate(kind: Opt, lr: number, beta: number, steps: number): Pt[] {
  let p: Pt = [...START];
  let v: Pt = [0, 0], m: Pt = [0, 0], s: Pt = [0, 0];
  const path: Pt[] = [[...p]];
  for (let t = 1; t <= steps; t++) {
    const g = grad(p);
    if (kind === "gd") {
      p = [p[0] - lr * g[0], p[1] - lr * g[1]];
    } else if (kind === "momentum") {
      v = [beta * v[0] + g[0], beta * v[1] + g[1]];
      p = [p[0] - lr * v[0], p[1] - lr * v[1]];
    } else {
      m = [0.9 * m[0] + 0.1 * g[0], 0.9 * m[1] + 0.1 * g[1]];
      s = [0.999 * s[0] + 0.001 * g[0] * g[0], 0.999 * s[1] + 0.001 * g[1] * g[1]];
      const c1 = 1 - 0.9 ** t, c2 = 1 - 0.999 ** t;
      p = [0, 1].map((i) => p[i] - (lr * (m[i] / c1)) / (Math.sqrt(s[i] / c2) + 1e-8)) as Pt;
    }
    path.push([...p]);
    if (!p.every(Number.isFinite) || Math.abs(p[0]) > 1e6 || Math.abs(p[1]) > 1e6) break;
  }
  return path;
}

export const blownUp = (p: Pt) => !p.every(Number.isFinite) || Math.abs(p[0]) > 50 || Math.abs(p[1]) > 50;
