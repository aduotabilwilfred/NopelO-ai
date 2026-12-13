import { describe, expect, it } from "vitest";
import { hubPage, parseTab, type HubRow } from "./discussHubMath";

const row = (i: number, o: Partial<HubRow> = {}): HubRow => ({ id: `t${i}`, track: "a", concept: "c", title: `T${i}`, author: "x", mine: false, createdAt: new Date(2026, 0, i + 1), votes: 0, replies: 0, ...o });

describe("discuss hub", () => {
  it("newest first by default", () => {
    expect(hubPage([row(1), row(3), row(2)], "new", null, 1).rows.map((r) => r.id)).toEqual(["t3", "t2", "t1"]);
  });
  it("top sorts by votes then recency", () => {
    const r = hubPage([row(1, { votes: 5 }), row(2, { votes: 5 }), row(3, { votes: 9 })], "top", null, 1).rows.map((x) => x.id);
    expect(r).toEqual(["t3", "t2", "t1"]);
  });
  it("unanswered keeps only threads with no replies", () => {
    expect(hubPage([row(1, { replies: 2 }), row(2)], "unanswered", null, 1).rows.map((r) => r.id)).toEqual(["t2"]);
  });
  it("mine and track filters", () => {
    const rows = [row(1, { mine: true }), row(2, { mine: true, track: "b" }), row(3)];
    expect(hubPage(rows, "mine", null, 1).total).toBe(2);
    expect(hubPage(rows, "mine", "b", 1).rows.map((r) => r.id)).toEqual(["t2"]);
  });
  it("pages of 20 and clamps the page number", () => {
    const rows = Array.from({ length: 45 }, (_, i) => row(i));
    const p = hubPage(rows, "new", null, 3);
    expect(p.pages).toBe(3);
    expect(p.rows.length).toBe(5);
    expect(hubPage(rows, "new", null, 99).rows.length).toBe(5);
    expect(hubPage(rows, "new", null, -4).rows.length).toBe(20);
  });
  it("parses tabs safely", () => {
    expect(parseTab("top")).toBe("top");
    expect(parseTab("<script>")).toBe("new");
  });
});
