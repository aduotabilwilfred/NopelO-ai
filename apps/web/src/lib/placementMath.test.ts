import { describe, expect, it } from "vitest";
import { isCountry, isGoal, placementOutcome } from "./placementMath";

const q = (track: string, correct: boolean) => ({ track, correct });

describe("placementOutcome", () => {
  it("starts at the first track with a miss", () => {
    expect(placementOutcome([q("a", true), q("b", false), q("c", false), q("d", true)])).toEqual({ known: 2, total: 4, startTrack: "b" });
  });
  it("starts at the last track when everything was known", () => {
    expect(placementOutcome([q("a", true), q("b", true)])).toEqual({ known: 2, total: 2, startTrack: "b" });
  });
  it("starts at the first track when nothing was known", () => {
    expect(placementOutcome([q("a", false), q("b", false)]).startTrack).toBe("a");
  });
});

describe("lists", () => {
  it("accepts only known goals and countries", () => {
    expect(isGoal("gaps")).toBe(true);
    expect(isGoal("x")).toBe(false);
    expect(isCountry("Ghana")).toBe(true);
    expect(isCountry("Atlantis")).toBe(false);
  });
});
