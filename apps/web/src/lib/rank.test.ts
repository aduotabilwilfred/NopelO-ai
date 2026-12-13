import { describe, expect, it } from "vitest";
import { fasterThan } from "./rank";

describe("fasterThan", () => {
  it("is null with fewer than five peers", () => expect(fasterThan(5, [10, 20, 30, 40])).toBeNull());
  it("counts peers who are slower", () => expect(fasterThan(25, [10, 20, 30, 40, 50])).toBe(60));
  it("does not count equal runtimes as slower", () => expect(fasterThan(30, [30, 30, 30, 30, 30])).toBe(0));
  it("can be 100", () => expect(fasterThan(1, [2, 3, 4, 5, 6])).toBe(100));
});
