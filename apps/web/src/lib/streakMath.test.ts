import { describe, expect, it } from "vitest";
import { bestStreak, currentStreak, lastSevenDays, monthCells } from "./streakMath";

const today = new Date("2026-12-11T10:00:00Z");
const s = (...d: string[]) => new Set(d);

describe("streaks", () => {
  it("counts consecutive days ending today", () => {
    expect(currentStreak(s("2026-12-09", "2026-12-10", "2026-12-11"), today)).toBe(3);
  });
  it("keeps a streak alive until the day ends", () => {
    expect(currentStreak(s("2026-12-09", "2026-12-10"), today)).toBe(2);
  });
  it("is zero after a missed day", () => {
    expect(currentStreak(s("2026-12-08"), today)).toBe(0);
    expect(currentStreak(new Set(), today)).toBe(0);
  });
  it("finds the best run, across month ends", () => {
    expect(bestStreak(s("2026-11-29", "2026-11-30", "2026-12-01", "2026-12-05"))).toBe(3);
    expect(bestStreak(new Set())).toBe(0);
  });
});

describe("calendar", () => {
  it("starts December 2026 on a Tuesday, Monday-first", () => {
    const cells = monthCells(s("2026-12-01"), today);
    expect(cells[0]).toBeNull();
    expect(cells[1]).toMatchObject({ day: 1, practised: true });
    expect(cells.filter(Boolean)).toHaveLength(31);
  });
  it("marks today and the future", () => {
    const cells = monthCells(new Set(), today).filter(Boolean);
    expect(cells.find((c) => c!.today)!.day).toBe(11);
    expect(cells.find((c) => c!.day === 12)!.future).toBe(true);
  });
  it("lists seven days ending today", () => {
    const w = lastSevenDays(new Map([["2026-12-11", 4]]), today);
    expect(w).toHaveLength(7);
    expect(w[6]).toMatchObject({ key: "2026-12-11", count: 4 });
    expect(w[0].key).toBe("2026-12-05");
  });
});
