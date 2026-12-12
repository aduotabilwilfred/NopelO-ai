import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { signInSchema, signUpSchema } from "./validation";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("correct horse batterY", hash)).toBe(false);
  });

  it("salts every hash differently", async () => {
    expect(await hashPassword("same-password")).not.toBe(await hashPassword("same-password"));
  });

  it("rejects malformed stored values instead of throwing", async () => {
    expect(await verifyPassword("x", "")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$1$2$3$4$5")).toBe(false);
  });
});

describe("validation", () => {
  it("lower-cases and trims the email", () => {
    const r = signUpSchema.parse({ name: " Ada ", email: "  Ada@Example.COM ", password: "longenough" });
    expect(r.email).toBe("ada@example.com");
    expect(r.name).toBe("Ada");
  });

  it("rejects short passwords and bad emails", () => {
    expect(signUpSchema.safeParse({ name: "A", email: "a@b.co", password: "short" }).success).toBe(false);
    expect(signUpSchema.safeParse({ name: "A", email: "nope", password: "longenough" }).success).toBe(false);
    expect(signInSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });
});
