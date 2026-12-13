import { describe, expect, it } from "vitest";
import { cleanMessages, makeLimiter, MAX_CHARS, MAX_TURNS, systemPrompt } from "./tutorPrompt";

describe("cleanMessages", () => {
  it("keeps only the last turns and starts with the learner", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 === 0 ? ("user" as const) : ("assistant" as const), content: `m${i}` }));
    const out = cleanMessages(many.slice(0, 19));
    expect(out.length).toBeLessThanOrEqual(MAX_TURNS);
    expect(out[0].role).toBe("user");
    expect(out[out.length - 1].role).toBe("user");
  });
  it("trims, drops empties and cuts long messages", () => {
    const out = cleanMessages([{ role: "user", content: "  hi  " }, { role: "assistant", content: "   " }, { role: "user", content: "x".repeat(5000) }]);
    expect(out[0].content).toBe("hi");
    expect(out[out.length - 1].content.length).toBe(MAX_CHARS);
  });
  it("returns nothing when the last message is not the learner's", () => {
    expect(cleanMessages([{ role: "user", content: "a" }, { role: "assistant", content: "b" }])).toEqual([]);
  });
});

describe("makeLimiter", () => {
  it("blocks after the limit and recovers after the window", () => {
    const ok = makeLimiter(2, 1000);
    expect(ok("a", 0)).toBe(true);
    expect(ok("a", 10)).toBe(true);
    expect(ok("a", 20)).toBe(false);
    expect(ok("b", 20)).toBe(true);
    expect(ok("a", 1500)).toBe(true);
  });
});

describe("systemPrompt", () => {
  it("names the concept and forbids giving the answer", () => {
    const p = systemPrompt({ trackTitle: "Calculus", conceptTitle: "Gradient", summary: "", step: "code" });
    expect(p).toContain("Gradient");
    expect(p).toMatch(/Never write the full answer/);
  });
});
