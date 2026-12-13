/** Pure layout for the roadmap map: modules are columns, concepts stack down each column, prerequisites are curves. */

export type MapConcept = { id: string; title: string; module: string; prerequisites: string[] };
export type MapNode = { id: string; x: number; y: number; module: string };
export type MapEdge = { from: string; to: string; d: string };
export type MapLayout = {
  width: number;
  height: number;
  nodes: MapNode[];
  edges: MapEdge[];
  columns: { module: string; x: number }[];
};

export const NODE_W = 220;
export const NODE_H = 52;
const COL_GAP = 290;
const ROW_GAP = 70;
const LEFT = 24;
const TOP = 56;

export function layoutTrack(concepts: MapConcept[], moduleOrder: string[]): MapLayout {
  const rows = new Map<string, number>();
  const nodes: MapNode[] = concepts.map((c) => {
    const col = Math.max(0, moduleOrder.indexOf(c.module));
    const row = rows.get(c.module) ?? 0;
    rows.set(c.module, row + 1);
    return { id: c.id, module: c.module, x: LEFT + col * COL_GAP, y: TOP + row * ROW_GAP };
  });
  const at = new Map(nodes.map((n) => [n.id, n]));
  const edges: MapEdge[] = [];
  for (const c of concepts) {
    const to = at.get(c.id)!;
    for (const pre of c.prerequisites) {
      const from = at.get(pre);
      if (!from || from.id === to.id) continue;
      let d: string;
      if (from.x === to.x) {
        // Same column: leave the bottom of the upper node, enter the top of the lower one.
        const [a, b] = from.y <= to.y ? [from, to] : [to, from];
        const x = a.x + NODE_W / 2 + (Math.abs(from.y - to.y) > ROW_GAP ? 28 : 0);
        d = `M ${x} ${a.y + NODE_H} L ${x} ${b.y}`;
      } else {
        const [a, b] = from.x < to.x ? [from, to] : [to, from];
        const x1 = a.x + NODE_W;
        const y1 = a.y + NODE_H / 2;
        const x2 = b.x;
        const y2 = b.y + NODE_H / 2;
        const mid = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
      }
      edges.push({ from: from.id, to: to.id, d });
    }
  }
  const tallest = Math.max(0, ...rows.values());
  return {
    width: LEFT * 2 + Math.max(1, moduleOrder.length) * COL_GAP - (COL_GAP - NODE_W),
    height: TOP + tallest * ROW_GAP + 24,
    nodes,
    edges,
    columns: moduleOrder.map((module, i) => ({ module, x: LEFT + i * COL_GAP })),
  };
}

export type NodeState = "mastered" | "progress" | "available" | "locked";

/** Mastered at 80%+, in progress above 0, locked while some prerequisite is not yet mastered and nothing is done. */
export function nodeState(mastery: number, prerequisiteMastery: number[]): NodeState {
  if (mastery >= 80) return "mastered";
  if (mastery > 0) return "progress";
  return prerequisiteMastery.some((m) => m < 80) ? "locked" : "available";
}
