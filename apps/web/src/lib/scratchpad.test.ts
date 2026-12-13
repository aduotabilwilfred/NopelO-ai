import { describe, expect, it } from "vitest";
import { badCells, diffGrid, explainMismatch, parseGrid, shapeText } from "./scratchpad";

describe("parseGrid", () => {
  it("reads scalars, vectors and matrices", () => {
    expect(parseGrid("3.5")).toMatchObject({ shape: [], data: [3.5] });
    expect(parseGrid("[1, 2, 3]")).toMatchObject({ shape: [3], rows: 1, cols: 3 });
    expect(parseGrid("[[1.0, 2.0], [3.0, 4.0]]")).toMatchObject({ shape: [2, 2], data: [1, 2, 3, 4] });
  });
  it("reads nan and inf the way Python prints them", () => {
    const g = parseGrid("[[1.0, nan], [-inf, inf]]")!;
    expect(Number.isNaN(g.data[1])).toBe(true);
    expect(g.data[2]).toBe(-Infinity);
    expect(g.data[3]).toBe(Infinity);
  });
  it("refuses what it cannot draw", () => {
    expect(parseGrid(null)).toBeNull();
    expect(parseGrid("'text'")).toBeNull();
    expect(parseGrid("[[1, 2], [3]]")).toBeNull();
    expect(parseGrid("[[[1]]]")).toBeNull();
    expect(parseGrid("[]")).toBeNull();
  });
  it("prints shapes", () => {
    expect(shapeText(parseGrid("[1,2,3]")!)).toBe("(3,)");
    expect(shapeText(parseGrid("[[1,2],[3,4]]")!)).toBe("(2, 2)");
  });
});

describe("mismatch helpers", () => {
  const a = parseGrid("[[1, 2], [3, nan]]")!;
  const b = parseGrid("[[1, 2], [3, 4]]")!;
  it("finds NaN positions", () => expect(badCells(a)).toMatchObject({ count: 1, nan: 1, at: [[1, 1]] }));
  it("diffs same-shape grids and treats matching NaN as equal", () => {
    expect(diffGrid(a, b)!.data).toEqual([false, false, false, true]);
    expect(diffGrid(a, a)!.data.some(Boolean)).toBe(false);
    expect(diffGrid(a, parseGrid("[1,2]")!)).toBeNull();
  });
  it("explains NaN first, then shape, then count", () => {
    expect(explainMismatch(a, b)).toMatch(/NaN/);
    expect(explainMismatch(parseGrid("[1,2]")!, b)).toMatch(/shape is \(2,\) but .* \(2, 2\)/);
    expect(explainMismatch(parseGrid("[[1,2],[3,5]]")!, b)).toBe("1 of 4 values differ.");
    expect(explainMismatch(null, b)).toBeNull();
  });
});
