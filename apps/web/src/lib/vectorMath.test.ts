import { describe, expect, it } from "vitest";
import { angleDeg, applyMatrix, determinant, cosine, dot, norm, place, project, unit } from "./vectorMath";

describe("vectorMath", () => {
  it("computes dot, norm and cosine", () => {
    expect(dot({ x: 4, y: 1 }, { x: 2, y: 3 })).toBe(11);
    expect(norm({ x: 3, y: 4 })).toBe(5);
    expect(cosine({ x: 3, y: 1 }, { x: 1, y: 3 })).toBeCloseTo(0.6, 12);
    expect(angleDeg({ x: 1, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(90, 9);
    expect(angleDeg({ x: 1, y: 0 }, { x: -1, y: 0 })).toBeCloseTo(180, 9);
  });
  it("never returns NaN for a zero vector", () => {
    expect(cosine({ x: 0, y: 0 }, { x: 1, y: 1 })).toBe(0);
    expect(unit({ x: 0, y: 0 })).toBeNull();
    expect(project({ x: 1, y: 1 }, { x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
  });
  it("cosine does not change when a vector is stretched", () => {
    expect(cosine({ x: 1, y: 2 }, { x: 3, y: 1 })).toBeCloseTo(cosine({ x: 5, y: 10 }, { x: 3, y: 1 }), 12);
  });
  it("projects onto the line and returns a unit vector of length 1", () => {
    expect(project({ x: 2, y: 3 }, { x: 4, y: 0 })).toEqual({ x: 2, y: 0 });
    expect(norm(unit({ x: 3, y: 4 })!)).toBeCloseTo(1, 12);
  });
  it("snaps to half steps and stays on the plane", () => {
    expect(place({ x: 3.3, y: 1.8 }, true)).toEqual({ x: 3.5, y: 2 });
    expect(place({ x: 40, y: -40 }, false)).toEqual({ x: 9, y: -1 });
  });
  it("applies a 2 by 2 matrix as column 1 times x1 plus column 2 times x2", () => {
    // A = [[2, 0], [1, 3]] has columns (2, 1) and (0, 3).
    expect(applyMatrix({ x: 2, y: 1 }, { x: 0, y: 3 }, { x: 1, y: 1 })).toEqual({ x: 2, y: 4 });
    expect(applyMatrix({ x: 2, y: 1 }, { x: 0, y: 3 }, { x: 5, y: 2 })).toEqual({ x: 10, y: 11 });
  });
  it("the determinant is the area of the image of the unit square, negative when flipped", () => {
    expect(determinant({ x: 2, y: 1 }, { x: 0, y: 3 })).toBe(6);
    expect(determinant({ x: 0, y: 1 }, { x: 1, y: 0 })).toBe(-1);
    expect(determinant({ x: 1, y: 2 }, { x: 2, y: 4 })).toBe(0);
  });
});
