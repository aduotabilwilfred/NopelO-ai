import { describe, expect, it } from "vitest";
import { SURFACES, bandParity, clampPoint, stepDownhill, type SurfaceName } from "./surfaceMath";

describe("surface figure maths", () => {
  it("every listed gradient matches a tiny central difference", () => {
    const h = 1e-6;
    for (const name of Object.keys(SURFACES) as SurfaceName[]) {
      const { f, grad } = SURFACES[name];
      const [gx, gy] = grad(1.3, -0.7);
      expect((f(1.3 + h, -0.7) - f(1.3 - h, -0.7)) / (2 * h)).toBeCloseTo(gx, 4);
      expect((f(1.3, -0.7 + h) - f(1.3, -0.7 - h)) / (2 * h)).toBeCloseTo(gy, 4);
    }
  });
  it("a downhill step on the bowl moves toward the origin by 20 percent", () => {
    const [x, y] = stepDownhill("bowl", 2, 2);
    expect(x).toBeCloseTo(1.6, 12);
    expect(y).toBeCloseTo(1.6, 12);
  });
  it("the valley is steeper in y, so the same step cuts y much harder", () => {
    const [x, y] = stepDownhill("valley", 2, 1);
    expect(x).toBeCloseTo(1.6, 12);
    expect(y).toBeCloseTo(0.2, 12);
  });
  it("the saddle gradient is zero at the origin", () => {
    expect(SURFACES.saddle.grad(0, 0)).toEqual([0, -0]);
  });
  it("keeps the point on the plot and alternates bands", () => {
    expect(clampPoint(9)).toBeLessThan(3);
    expect(bandParity(0.5, 1)).toBe(0);
    expect(bandParity(1.5, 1)).toBe(1);
    expect(bandParity(-0.5, 1)).toBe(1);
  });
});
