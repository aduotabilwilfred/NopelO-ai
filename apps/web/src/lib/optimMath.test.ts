import { describe, expect, it } from "vitest";
import { blownUp, loss, simulate, START } from "./optimMath";

describe("optimiser figure maths", () => {
  it("plain gradient descent multiplies each coordinate by 1 − lr·h", () => {
    const p = simulate("gd", 0.1, 0.9, 1)[1];
    expect(p[0]).toBeCloseTo(-4 * 0.9, 12);
    expect(p[1]).toBeCloseTo(1.5 * 0, 12);
  });
  it("momentum with beta 0 is plain gradient descent", () => {
    expect(simulate("momentum", 0.1, 0, 20)).toEqual(simulate("gd", 0.1, 0, 20));
  });
  it("momentum beats plain descent along the valley", () => {
    expect(loss(simulate("momentum", 0.03, 0.9, 60).at(-1)!)).toBeLessThan(loss(simulate("gd", 0.03, 0.9, 60).at(-1)!));
  });
  it("the first Adam step moves each coordinate by about lr", () => {
    const p = simulate("adam", 0.1, 0.9, 1)[1];
    expect(p[0] - START[0]).toBeCloseTo(0.1, 6);
    expect(p[1] - START[1]).toBeCloseTo(-0.1, 6);
  });
  it("a rate past the limit blows up", () => {
    expect(blownUp(simulate("gd", 0.25, 0.9, 200).at(-1)!)).toBe(true);
  });
});
