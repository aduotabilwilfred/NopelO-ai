import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/db", () => ({ getDb: () => ({}) }));
vi.mock("@/lib/grader", () => ({ gradeSubmission: vi.fn() }));

const { configChecks } = await import("./integrations");
const by = (env: Record<string, string>) => Object.fromEntries(configChecks(env).map((c) => [c.id, c]));

describe("configChecks", () => {
  it("flags everything missing in production", () => {
    const c = by({ NODE_ENV: "production" });
    expect(c.site.level).toBe("fail");
    expect(c.grader.level).toBe("fail");
    expect(c.email.level).toBe("fail");
    expect(c.paystack.level).toBe("off");
    expect(c.admin.level).toBe("warn");
  });
  it("is calm in development with nothing set", () => {
    const c = by({ NODE_ENV: "development", AUTH_URL: "http://localhost:3000" });
    expect(c.grader.level).toBe("off");
    expect(c.email.level).toBe("off");
    expect(c.site.level).toBe("warn");
  });
  it("catches a localhost address, a missing slash, and a half-set tutor", () => {
    const c = by({ NODE_ENV: "production", AUTH_URL: "http://localhost:3000", GRADER_URL: "https://x.modal.run", GRADER_TOKEN: "t", TUTOR_API_URL: "https://m" });
    expect(c.site.level).toBe("fail");
    expect(c.grader.level).toBe("warn");
    expect(c.tutor.level).toBe("fail");
  });
  it("tells a test Paystack key from a live one and never repeats a secret", () => {
    const env = { NODE_ENV: "production", AUTH_URL: "https://nopelo.ai", GRADER_URL: "https://x/", GRADER_TOKEN: "SECRET-TOKEN", RESEND_API_KEY: "re_SECRET", EMAIL_FROM: "NopelO <hello@nopelo.ai>", TUTOR_API_URL: "https://m", TUTOR_API_KEY: "TUTOR-SECRET", TUTOR_MODEL: "m", ADMIN_EMAILS: "a@b.c" };
    expect(by({ ...env, PAYSTACK_SECRET_KEY: "sk_test_abc" }).paystack.level).toBe("warn");
    expect(by({ ...env, PAYSTACK_SECRET_KEY: "sk_live_abc" }).paystack.level).toBe("ok");
    const all = JSON.stringify(configChecks({ ...env, PAYSTACK_SECRET_KEY: "sk_live_SECRET" }));
    for (const s of ["SECRET-TOKEN", "re_SECRET", "TUTOR-SECRET", "sk_live_SECRET"]) expect(all).not.toContain(s);
    expect(configChecks({ ...env, PAYSTACK_SECRET_KEY: "sk_live_x" }).every((c) => c.level === "ok")).toBe(true);
  });
});
