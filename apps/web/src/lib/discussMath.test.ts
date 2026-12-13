import { describe, expect, it } from "vitest";
import { cleanBody, cleanTitle, displayName, isHidden, looksLikeSolution, sortThreads } from "./discussMath";

describe("cleanTitle", () => {
  it("needs 5 to 120 characters after tidying", () => {
    expect(cleanTitle("  Why  is   this   NaN? ")).toBe("Why is this NaN?");
    expect(cleanTitle("Hi")).toBeNull();
    expect(cleanTitle("x".repeat(121))).toBeNull();
  });
});
describe("cleanBody", () => {
  it("keeps paragraphs, drops extra blank lines and limits length", () => {
    expect(cleanBody("a\r\n\r\n\r\n\r\nb  \n")).toBe("a\n\nb");
    expect(cleanBody("   ")).toBeNull();
    expect(cleanBody("x".repeat(4001))).toBeNull();
  });
});
describe("looksLikeSolution", () => {
  it("flags fenced blocks and runs of indented code", () => {
    expect(looksLikeSolution("try this\n```py\nreturn a@b\n```")).toBe(true);
    expect(looksLikeSolution("hm\n    a = 1\n    b = 2\n    return a")).toBe(true);
  });
  it("lets inline code and prose through", () => {
    expect(looksLikeSolution("Remember `np.dot` needs matching shapes.\n    one indented line")).toBe(false);
  });
});
describe("displayName", () => {
  it("shortens to first name and last initial", () => {
    expect(displayName("Ama Owusu")).toBe("Ama O.");
    expect(displayName("Kofi")).toBe("Kofi");
    expect(displayName("  ")).toBe("A learner");
    expect(displayName("Ama Kwame mensah")).toBe("Ama M.");
  });
});
describe("isHidden", () => { it("hides at three reports", () => { expect(isHidden(2)).toBe(false); expect(isHidden(3)).toBe(true); }); });
describe("sortThreads", () => {
  const a = { votes: 1, createdAt: new Date(1) }, b = { votes: 5, createdAt: new Date(0) }, c = { votes: 5, createdAt: new Date(2) };
  it("sorts newest first", () => expect(sortThreads([a, b, c], "new")).toEqual([c, a, b]));
  it("sorts top first, newest breaking ties", () => expect(sortThreads([a, b, c], "top")).toEqual([c, b, a]));
});
