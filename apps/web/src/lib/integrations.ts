import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { gradeSubmission, type GradeResult } from "@/lib/grader";

export type Level = "ok" | "warn" | "fail" | "off";
export type Check = { id: string; label: string; level: Level; detail: string; ms?: number };
type Env = Record<string, string | undefined>;

const has = (v: string | undefined) => !!v && v.trim() !== "";

/**
 * What is configured, without calling anyone and without ever returning a secret.
 * Pure, so it is unit tested. Warnings name the mistakes people actually make on launch day.
 */
export function configChecks(env: Env): Check[] {
  const prod = env.NODE_ENV === "production";
  const out: Check[] = [];
  const add = (id: string, label: string, level: Level, detail: string) => out.push({ id, label, level, detail });

  const site = env.AUTH_URL ?? "";
  if (!has(site)) add("site", "Site address (AUTH_URL)", "fail", "Not set. Reset-password emails and Paystack return links will point nowhere.");
  else if (/localhost|127\.0\.0\.1/.test(site)) add("site", "Site address (AUTH_URL)", prod ? "fail" : "warn", `Set to ${site}. Learners cannot reach this address.`);
  else if (!site.startsWith("https://")) add("site", "Site address (AUTH_URL)", "warn", `Set to ${site}. Use https.`);
  else add("site", "Site address (AUTH_URL)", "ok", site);

  const g = env.GRADER_URL ?? "";
  if (!has(g)) add("grader", "Grader (Modal)", prod ? "fail" : "off", prod ? "GRADER_URL is not set, so no code can be graded." : "Not set. Using the local subprocess, which is fine for development only.");
  else if (!has(env.GRADER_TOKEN)) add("grader", "Grader (Modal)", "fail", "GRADER_URL is set but GRADER_TOKEN is missing.");
  else if (!g.endsWith("/")) add("grader", "Grader (Modal)", "warn", "GRADER_URL should end with a slash.");
  else add("grader", "Grader (Modal)", "ok", "URL and token are set.");

  if (!has(env.RESEND_API_KEY)) add("email", "Email (Resend)", prod ? "fail" : "off", prod ? "RESEND_API_KEY is not set: password resets and receipts will fail." : "Not set. Emails print to the server log.");
  else if (!has(env.EMAIL_FROM)) add("email", "Email (Resend)", "fail", "RESEND_API_KEY is set but EMAIL_FROM is missing.");
  else add("email", "Email (Resend)", "ok", `Sending as ${env.EMAIL_FROM}.`);

  const pk = env.PAYSTACK_SECRET_KEY ?? "";
  if (!has(pk)) add("paystack", "Payments (Paystack)", "off", "Not set. Checkout is off.");
  else if (pk.startsWith("sk_test_")) add("paystack", "Payments (Paystack)", prod ? "warn" : "ok", "Test key. Real cards will not be charged. Switch to sk_live_ when you go live.");
  else if (pk.startsWith("sk_live_")) add("paystack", "Payments (Paystack)", "ok", "Live key. Real money moves.");
  else add("paystack", "Payments (Paystack)", "warn", "The key does not start with sk_test_ or sk_live_.");

  const t = [env.TUTOR_API_URL, env.TUTOR_API_KEY, env.TUTOR_MODEL].filter(has).length;
  if (t === 0) add("tutor", "AI tutor", "off", "Not set. The tutor panel says it is not switched on yet.");
  else if (t < 3) add("tutor", "AI tutor", "fail", "Set all three of TUTOR_API_URL, TUTOR_API_KEY and TUTOR_MODEL.");
  else add("tutor", "AI tutor", "ok", `Model ${env.TUTOR_MODEL}.`);

  const admins = (env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean).length;
  add("admin", "Moderators (ADMIN_EMAILS)", admins ? "ok" : "warn", admins ? `${admins} address${admins === 1 ? "" : "es"}.` : "Empty. Nobody can open the admin pages.");
  return out;
}

const timed = async (id: string, label: string, run: () => Promise<{ level: Level; detail: string }>): Promise<Check> => {
  const t0 = Date.now();
  try {
    const r = await run();
    return { id, label, ...r, ms: Date.now() - t0 };
  } catch (e) {
    return { id, label, level: "fail", detail: e instanceof Error ? e.message.slice(0, 200) : "Failed.", ms: Date.now() - t0 };
  }
};

const TESTS = `
from nopelo_testing import case, check

@case()
def returns_three(solution):
    check.value(solution.f(), 3)
`;

const probe = (name: string, code: string, accept: (r: GradeResult) => boolean, want: string) =>
  timed(`grader:${name}`, `Grader: ${name}`, async () => {
    const r = await gradeSubmission(code, TESTS);
    return accept(r) ? { level: "ok", detail: `${r.status} (${r.runtime_ms} ms), as wanted.` } : { level: "fail", detail: `Got ${r.status}; wanted ${want}.` };
  });

/**
 * Calls the real services. Only runs when a moderator presses the button, because it costs a little
 * (a few grader runs, one tutor token) and takes up to a minute.
 */
export async function liveChecks(env: Env = process.env): Promise<Check[]> {
  const jobs: Promise<Check>[] = [];

  jobs.push(timed("db", "Database", async () => {
    await getDb().execute(sql`select 1`);
    return { level: "ok", detail: "Answered." };
  }));

  if (has(env.GRADER_URL) || env.NODE_ENV !== "production") {
    jobs.push(probe("correct code is accepted", "def f():\n    return 3\n", (r) => r.status === "accepted", "accepted"));
    jobs.push(probe("wrong code is rejected", "def f():\n    return 4\n", (r) => r.status === "wrong_answer", "wrong_answer"));
    jobs.push(probe("an endless loop is stopped", "def f():\n    while True:\n        pass\n", (r) => r.status === "time_limit_exceeded", "time_limit_exceeded"));
    jobs.push(probe("a memory hog is stopped", "def f():\n    return len(bytearray(10**10))\n", (r) => r.status !== "accepted", "anything but accepted"));
    jobs.push(probe(
      "the network is closed",
      "import socket\ndef f():\n    socket.create_connection(('example.com', 80), 3)\n    return 3\n",
      (r) => r.status !== "accepted",
      "anything but accepted (learner code must not reach the internet)",
    ));
  }

  if (has(env.RESEND_API_KEY)) {
    jobs.push(timed("email", "Email: Resend key", async () => {
      const r = await fetch("https://api.resend.com/domains", { headers: { authorization: `Bearer ${env.RESEND_API_KEY}` }, signal: AbortSignal.timeout(10_000) });
      if (r.status === 401 || r.status === 403) return { level: "fail", detail: "Resend rejected the key." };
      if (!r.ok) return { level: "fail", detail: `Resend returned ${r.status}.` };
      const body = (await r.json()) as { data?: { name: string; status: string }[] };
      const from = /@([^>\s]+)/.exec(env.EMAIL_FROM ?? "")?.[1] ?? "";
      const d = body.data?.find((x) => x.name === from);
      if (!d) return { level: "warn", detail: `Key works, but ${from || "the sending domain"} is not in this Resend account. Until it is verified you can only email yourself.` };
      return d.status === "verified" ? { level: "ok", detail: `Key works and ${from} is verified.` } : { level: "warn", detail: `Key works, but ${from} is ${d.status}. Add the DNS records Resend shows.` };
    }));
  }

  if (has(env.PAYSTACK_SECRET_KEY)) {
    jobs.push(timed("paystack", "Payments: Paystack key", async () => {
      const base = (env.PAYSTACK_API_URL ?? "https://api.paystack.co").replace(/\/$/, "");
      const r = await fetch(`${base}/bank?perPage=1`, { headers: { authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` }, signal: AbortSignal.timeout(10_000) });
      if (r.status === 401) return { level: "fail", detail: "Paystack rejected the key." };
      if (!r.ok) return { level: "fail", detail: `Paystack returned ${r.status}.` };
      return { level: "ok", detail: "Key accepted. Currency (USD) is checked by running one test checkout, see the checklist." };
    }));
  }

  if (has(env.TUTOR_API_URL) && has(env.TUTOR_API_KEY) && has(env.TUTOR_MODEL)) {
    jobs.push(timed("tutor", "AI tutor: model answers", async () => {
      const r = await fetch(`${env.TUTOR_API_URL!.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { authorization: `Bearer ${env.TUTOR_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ model: env.TUTOR_MODEL, max_tokens: 5, messages: [{ role: "user", content: "Say ok." }] }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!r.ok) return { level: "fail", detail: `The model endpoint returned ${r.status}.` };
      const body = (await r.json()) as { choices?: unknown[] };
      return body.choices?.length ? { level: "ok", detail: "Answered." } : { level: "fail", detail: "Reply had no choices. Is this an OpenAI-compatible endpoint?" };
    }));
  }

  return Promise.all(jobs);
}
