/** Turn the text a failing test reports (Python's repr of a list) back into numbers the Scratchpad can draw. */
export type Grid = { shape: number[]; rows: number; cols: number; data: number[] };

const MAX_CELLS = 4096;

/** Parse `[[1.0, nan], [2, inf]]`, `3.5` or `[1, 2, 3]`. Returns null for anything that is not a plain number or list of numbers (up to 2D). */
export function parseGrid(text: string | null): Grid | null {
  if (!text || text.length > 60_000) return null;
  const json = text
    .replace(/(-?)\binf\b/g, (_m, sign: string) => (sign ? '"-inf"' : '"inf"'))
    .replace(/\bnan\b/g, '"nan"')
    .replace(/\bTrue\b/g, "1")
    .replace(/\bFalse\b/g, "0");
  let v: unknown;
  try {
    v = JSON.parse(json);
  } catch {
    return null;
  }
  const num = (x: unknown): number | null => (typeof x === "number" ? x : x === "nan" ? NaN : x === "inf" ? Infinity : x === "-inf" ? -Infinity : null);
  const scalar = num(v);
  if (scalar !== null) return { shape: [], rows: 1, cols: 1, data: [scalar] };
  if (!Array.isArray(v) || v.length === 0) return null;
  if (v.every((x) => num(x) !== null)) return { shape: [v.length], rows: 1, cols: v.length, data: v.map((x) => num(x)!) };
  if (v.every((r) => Array.isArray(r) && r.length === (v[0] as unknown[]).length && r.length > 0 && r.every((x: unknown) => num(x) !== null))) {
    const rows = v.length;
    const cols = (v[0] as unknown[]).length;
    if (rows * cols > MAX_CELLS) return null;
    return { shape: [rows, cols], rows, cols, data: (v as unknown[][]).flat().map((x) => num(x)!) };
  }
  return null;
}

export const shapeText = (g: Grid) => `(${g.shape.join(", ")}${g.shape.length === 1 ? "," : ""})`;

/** Positions (row, col) of every NaN or infinite cell, up to `limit`. */
export function badCells(g: Grid, limit = 6): { count: number; nan: number; inf: number; at: [number, number][] } {
  let nan = 0;
  let inf = 0;
  const at: [number, number][] = [];
  g.data.forEach((x, i) => {
    if (Number.isNaN(x)) nan++;
    else if (!Number.isFinite(x)) inf++;
    else return;
    if (at.length < limit) at.push([Math.floor(i / g.cols), i % g.cols]);
  });
  return { count: nan + inf, nan, inf, at };
}

/** Cells where yours differs from expected, with the same shape required. */
export function diffGrid(a: Grid, b: Grid): { shape: number[]; rows: number; cols: number; data: boolean[] } | null {
  if (a.rows !== b.rows || a.cols !== b.cols) return null;
  const data = a.data.map((x, i) => {
    const y = b.data[i];
    if (Number.isNaN(x) && Number.isNaN(y)) return false;
    if (x === y) return false;
    return !(Math.abs(x - y) <= 1e-8 + 1e-5 * Math.abs(y));
  });
  return { shape: a.shape, rows: a.rows, cols: a.cols, data };
}

/** Value to 0..1 for the colour scale, over the finite values of the grids shown together. */
export function scaleOf(grids: Grid[]): { min: number; max: number } {
  const vals = grids.flatMap((g) => g.data.filter(Number.isFinite));
  if (vals.length === 0) return { min: 0, max: 1 };
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return min === max ? { min: min - 1, max: max + 1 } : { min, max };
}

/** One plain-language line about what went wrong, from the numbers alone. */
export function explainMismatch(yours: Grid | null, expected: Grid | null): string | null {
  if (!yours || !expected) return null;
  const bad = badCells(yours);
  if (bad.count > 0) {
    const kind = bad.nan > 0 ? "NaN" : "infinite";
    return `Your result has ${bad.count} ${kind} ${bad.count === 1 ? "value" : "values"}. NaN usually comes from 0/0, log or sqrt of a bad value, or softmax over a row of -inf.`;
  }
  if (yours.rows !== expected.rows || yours.cols !== expected.cols) return `The shape is ${shapeText(yours)} but the test expects ${shapeText(expected)}.`;
  const d = diffGrid(yours, expected)!;
  const wrong = d.data.filter(Boolean).length;
  if (wrong === d.data.length && d.data.length > 1) return "Every value differs. Check the formula before the shapes.";
  return `${wrong} of ${d.data.length} values differ.`;
}
