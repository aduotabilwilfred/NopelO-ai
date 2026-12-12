import { describe, expect, it } from "vitest";
import { attentionWeights, softmaxRow, tokenVector } from "./attnMath";

const SENTENCE = ["the", "cat", "sat", "on", "the", "mat"];

describe("attention figure maths", () => {
  it("softmax rows add up to 1, even with huge scores", () => {
    expect(softmaxRow([1, 2, 3]).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(softmaxRow([1000, 1001])[1]).toBeCloseTo(0.7310585786, 8);
  });
  it("every row of weights adds up to 1", () => {
    for (const causal of [false, true]) for (const row of attentionWeights(SENTENCE, 3, causal)) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });
  it("the causal mask zeroes everything above the diagonal, and the first token only sees itself", () => {
    const w = attentionWeights(SENTENCE, 3, true);
    for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) expect(w[i][j]).toBe(0);
    expect(w[0][0]).toBe(1);
  });
  it("is deterministic, and the same word gets the same vector", () => {
    expect(attentionWeights(SENTENCE, 3, false)).toEqual(attentionWeights(SENTENCE, 3, false));
    expect(tokenVector("The", 3)).toEqual(tokenVector("the", 3));
    expect(tokenVector("cat", 3)).not.toEqual(tokenVector("mat", 3));
  });
});
