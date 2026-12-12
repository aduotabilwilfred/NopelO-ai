import { describe, expect, it } from "vitest";
import { assign, inertia, makePoints, runKMeans, update, type Pt } from "./kmeansMath";

describe("k-means figure maths", () => {
  it("makes the same 60 points for a seed", () => {
    expect(makePoints(1)).toEqual(makePoints(1));
    expect(makePoints(1)).toHaveLength(60);
    expect(makePoints(1)).not.toEqual(makePoints(2));
  });
  it("assigns to the nearest centroid and breaks ties to the lower index", () => {
    expect(assign([[0, 0], [10, 0]], [[1, 0], [9, 0]])).toEqual([0, 1]);
    expect(assign([[0, 0]], [[1, 0], [-1, 0]])).toEqual([0]);
  });
  it("updates to the cluster mean and keeps an empty cluster's centroid", () => {
    const pts: Pt[] = [[0, 0], [2, 0], [10, 10]];
    expect(update(pts, [0, 0, 0], [[5, 5], [7, 7]])).toEqual([[4, 10 / 3], [7, 7]]);
  });
  it("never increases the inertia as it iterates", () => {
    const pts = makePoints(3);
    const values = [0, 1, 2, 3, 5, 8].map((t) => runKMeans(pts, 3, t).inertia);
    for (let i = 1; i < values.length; i++) expect(values[i]!).toBeLessThanOrEqual(values[i - 1]! + 1e-9);
  });
  it("converges: no point moves after enough iterations", () => {
    expect(runKMeans(makePoints(1), 3, 30).reassigned).toBe(0);
  });
  it("one cluster sits at the mean of all points", () => {
    const pts = makePoints(2);
    const c = runKMeans(pts, 1, 1).centroids[0]!;
    expect(c[0]).toBeCloseTo(pts.reduce((s, p) => s + p[0], 0) / pts.length, 9);
    expect(inertia(pts, pts.map(() => 0), [c])).toBeGreaterThan(0);
  });
});
