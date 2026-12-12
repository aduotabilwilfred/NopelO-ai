import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GraderUnavailableError, gradeSubmission } from "./grader";

afterEach(() => vi.unstubAllEnvs());

describe("gradeSubmission", () => {
  it("refuses to run learner code on the web server in production without a grader", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("GRADER_URL", "");
    await expect(gradeSubmission("def f(): pass", "")).rejects.toBeInstanceOf(GraderUnavailableError);
  });

  it("needs a token when a grader URL is set", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("GRADER_URL", "https://grader.example.test/grade");
    vi.stubEnv("GRADER_TOKEN", "");
    await expect(gradeSubmission("def f(): pass", "")).rejects.toBeInstanceOf(GraderUnavailableError);
  });

  it("sends the bearer token and validates the response shape", async () => {
    vi.stubEnv("GRADER_URL", "https://grader.example.test/grade");
    vi.stubEnv("GRADER_TOKEN", "secret-token");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "accepted", results: [], runtime_ms: 3 }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const out = await gradeSubmission("code", "tests");
    expect(out.status).toBe("accepted");
    expect(fetchMock.mock.calls[0][1].headers.authorization).toBe("Bearer secret-token");
    vi.unstubAllGlobals();
  });

  it("rejects a malformed grader response instead of trusting it", async () => {
    vi.stubEnv("GRADER_URL", "https://grader.example.test/grade");
    vi.stubEnv("GRADER_TOKEN", "t");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "hacked" }), { status: 200 })));
    await expect(gradeSubmission("c", "t")).rejects.toThrow();
    vi.unstubAllGlobals();
  });
});
