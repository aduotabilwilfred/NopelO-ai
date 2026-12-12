import { describe, expect, it } from "vitest";
import { clientIp, isLockedOut, MAX_PER_EMAIL, MAX_PER_IP } from "./loginLimit";

describe("login lockout", () => {
  it("locks an email at the limit and not before", () => {
    expect(isLockedOut(MAX_PER_EMAIL - 1, 0)).toBe(false);
    expect(isLockedOut(MAX_PER_EMAIL, 0)).toBe(true);
  });
  it("locks a network address at its own, higher limit", () => {
    expect(isLockedOut(0, MAX_PER_IP - 1)).toBe(false);
    expect(isLockedOut(0, MAX_PER_IP)).toBe(true);
  });
  it("reads the first address in x-forwarded-for", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }))).toBe("203.0.113.9");
    expect(clientIp(new Headers())).toBeNull();
    expect(clientIp(undefined)).toBeNull();
  });
});
