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
