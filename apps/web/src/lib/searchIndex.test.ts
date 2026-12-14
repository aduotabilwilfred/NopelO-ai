import { describe, expect, it } from "vitest";
import { searchItems } from "./searchIndex";

const items = [
  { title: "Dot product", track: "Vectors", href: "/a" },
  { title: "Softmax", track: "Deep learning", href: "/b" },
  { title: "Cross-entropy and softmax loss", track: "Deep learning", href: "/c" },
];
describe("searchItems", () => {
  it("returns nothing for an empty query", () => expect(searchItems(items, "  ")).toEqual([]));
  it("ranks earlier title matches first", () => expect(searchItems(items, "softmax").map((x) => x.href)).toEqual(["/b", "/c"]));
  it("falls back to the track name", () => expect(searchItems(items, "vectors").map((x) => x.href)).toEqual(["/a"]));
});

import { enterAction } from "./searchIndex";

describe("enterAction", () => {
  const hit = { title: "Dot product", track: "Vectors", href: "/learn/v/dot" };
  it("opens the highlighted concept first", () => expect(enterAction("dot", hit, true)).toEqual({ kind: "go", href: "/learn/v/dot" }));
  it("sends other text to the tutor in the workspace box", () => expect(enterAction("  why is my loop slow?  ", null, true)).toEqual({ kind: "ask", text: "why is my loop slow?" }));
  it("searches problems in the plain header box", () => expect(enterAction("softmax", null, false)).toEqual({ kind: "go", href: "/problems?q=softmax" }));
  it("does nothing when empty", () => expect(enterAction("   ", null, true)).toEqual({ kind: "none" }));
  it("caps a long question at 1000 characters", () => expect((enterAction("x".repeat(1500), null, true) as { text: string }).text.length).toBe(1000));
});
