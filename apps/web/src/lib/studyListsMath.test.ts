import { describe, expect, it } from "vitest";
import { cleanListName, colorFor, itemKey } from "./studyListsMath";

describe("cleanListName", () => {
  it("collapses spaces and trims", () => expect(cleanListName("  My   list ")).toBe("My list"));
  it("rejects empty and long names", () => {
    expect(cleanListName("   ")).toBeNull();
    expect(cleanListName("x".repeat(41))).toBeNull();
    expect(cleanListName("x".repeat(40))).not.toBeNull();
  });
});
describe("colorFor", () => {
  it("cycles through the colours", () => {
    expect(colorFor(0)).toBe("grape");
    expect(colorFor(6)).toBe("grape");
    expect(colorFor(-1)).toBe("peach");
  });
});
it("itemKey joins track and concept", () => expect(itemKey("a", "b")).toBe("a/b"));
