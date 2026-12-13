import { describe, expect, it } from "vitest";
import { layoutTrack, nodeState, NODE_W } from "./roadmapLayout";

const concepts = [
  { id: "a", title: "A", module: "m1", prerequisites: [] },
  { id: "b", title: "B", module: "m1", prerequisites: ["a"] },
  { id: "c", title: "C", module: "m2", prerequisites: ["b", "missing"] },
];

describe("roadmap layout", () => {
  const l = layoutTrack(concepts, ["m1", "m2"]);
  it("puts modules in columns and stacks concepts down them", () => {
    const [a, b, c] = l.nodes;
    expect(a.x).toBe(b.x);
    expect(b.y).toBeGreaterThan(a.y);
    expect(c.x).toBeGreaterThan(a.x + NODE_W);
  });
  it("draws one curve per known prerequisite and ignores unknown ones", () => {
    expect(l.edges.map((e) => `${e.from}>${e.to}`)).toEqual(["a>b", "b>c"]);
    expect(l.edges[1].d.startsWith("M ")).toBe(true);
  });
  it("sizes the canvas to fit every node", () => {
    for (const n of l.nodes) {
      expect(n.x + NODE_W).toBeLessThanOrEqual(l.width);
      expect(n.y + 52).toBeLessThanOrEqual(l.height);
    }
  });
  it("handles an empty track", () => {
    expect(layoutTrack([], []).nodes).toEqual([]);
  });
});

describe("node state", () => {
  it("classifies mastery and prerequisites", () => {
    expect(nodeState(100, [])).toBe("mastered");
    expect(nodeState(40, [0])).toBe("progress");
    expect(nodeState(0, [])).toBe("available");
    expect(nodeState(0, [90, 20])).toBe("locked");
    expect(nodeState(0, [90, 85])).toBe("available");
  });
});
