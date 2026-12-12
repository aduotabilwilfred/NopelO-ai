import { describe, expect, it } from "vitest";
import { LOGITS, draw, entropyBits, processed, softmax } from "./samplerMath";

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe("sampler figure maths", () => {
  it("softmax adds up to 1", () => expect(sum(softmax(LOGITS))).toBeCloseTo(1, 12));
  it("with nothing cut, processed equals plain softmax", () => {
    processed(LOGITS, 1, 0, 1).forEach((v, i) => expect(v).toBeCloseTo(softmax(LOGITS)[i], 12));
  });
  it("top-k keeps exactly k tokens and renormalises", () => {
    const p = processed(LOGITS, 1, 2, 1);
    expect(p.filter((v) => v > 0)).toHaveLength(2);
    expect(sum(p)).toBeCloseTo(1, 12);
    expect(p[0]).toBeGreaterThan(p[1]);
  });
  it("top-p keeps the smallest set reaching p", () => {
    const base = softmax(LOGITS);
    const p = processed(LOGITS, 1, 0, base[0] + base[1] - 0.001);
    expect(p.filter((v) => v > 0)).toHaveLength(2);
    expect(processed(LOGITS, 1, 0, 0.01).filter((v) => v > 0)).toHaveLength(1);
  });
  it("a low temperature sharpens and a high one flattens", () => {
    expect(entropyBits(processed(LOGITS, 0.2, 0, 1))).toBeLessThan(entropyBits(processed(LOGITS, 1, 0, 1)));
    expect(entropyBits(processed(LOGITS, 2.5, 0, 1))).toBeGreaterThan(entropyBits(processed(LOGITS, 1, 0, 1)));
  });
  it("draws are repeatable and never pick a cut token", () => {
    const p = processed(LOGITS, 1, 2, 1);
    for (let n = 0; n < 200; n++) {
      expect(draw(p, 7, n)).toBe(draw(p, 7, n));
      expect(p[draw(p, 7, n)]).toBeGreaterThan(0);
    }
  });
});
