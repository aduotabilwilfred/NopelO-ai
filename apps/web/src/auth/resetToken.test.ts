import { describe, expect, it } from "vitest";
import { generateResetToken, hashResetToken } from "./resetToken";
import { resetPasswordSchema } from "./validation";

describe("reset tokens", () => {
  it("makes long, unique, URL-safe tokens", () => {
    const a = generateResetToken();
    const b = generateResetToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("stores a hash that differs from the token and is stable", () => {
    const token = generateResetToken();
    expect(hashResetToken(token)).not.toContain(token);
    expect(hashResetToken(token)).toBe(hashResetToken(token));
    expect(hashResetToken(token)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("reset form validation", () => {
  const token = "x".repeat(43);
  it("requires matching passwords of at least 8 characters", () => {
    expect(resetPasswordSchema.safeParse({ token, password: "longenough", confirm: "longenough" }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ token, password: "longenough", confirm: "different1" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ token, password: "short", confirm: "short" }).success).toBe(false);
  });
});
