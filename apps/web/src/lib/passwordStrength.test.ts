import { describe, expect, it } from "vitest";
import { passwordStrength } from "./passwordStrength";

describe("passwordStrength", () => {
  it("is empty for no input", () => expect(passwordStrength("").score).toBe(0));
  it("calls short passwords weak", () => expect(passwordStrength("abc1").score).toBeLessThanOrEqual(1));
  it("rises with length and variety", () => {
    const a = passwordStrength("abcdefgh").score;
    const b = passwordStrength("Abcdefgh1234").score;
    const c = passwordStrength("Abcdefgh1234!?").score;
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThanOrEqual(b);
    expect(c).toBeLessThanOrEqual(4);
  });
});
