import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { HealthRunner, Row, type RunState } from "@/components/HealthRunner";
import { sendEmail } from "@/lib/email";
import { configChecks, liveChecks } from "@/lib/integrations";
import { isModerator } from "@/lib/moderation";

export const metadata = { title: "Launch checks | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

async function run(): Promise<RunState> {
  "use server";
  const session = await auth();
  if (!isModerator(session?.user?.email)) return { message: "Not allowed." };
  return { checks: await liveChecks(), at: new Date().toLocaleTimeString("en-GB") };
}

async function sendTest(): Promise<RunState> {
  "use server";
  const to = (await auth())?.user?.email;
  if (!isModerator(to) || !to) return { message: "Not allowed." };
  try {
    await sendEmail({ to, subject: "NopelO test message", text: "If you can read this, email is working." });
    return { message: `Sent to ${to}. Check the inbox, and the spam folder, then confirm the sender name looks right.` };
  } catch (e) {
    return { message: `Failed: ${e instanceof Error ? e.message : "unknown error"}` };
  }
}

export default async function HealthPage() {
  const session = await auth();
  if (!isModerator(session?.user?.email)) notFound();
  const checks = configChecks(process.env);
  const site = (process.env.AUTH_URL ?? "").replace(/\/$/, "");
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 28 }}>Launch checks</h1>
      <p className="muted" style={{ margin: 0 }}>What is set up, and whether it works. Settings are checked below without calling anyone. Secrets are never shown.</p>
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {checks.map((c) => <Row key={c.id} c={c} />)}
      </section>
      {site && (
        <p className="well" style={{ margin: 0, padding: 12, fontSize: 14 }}>
          Paystack webhook address: <code className="mono">{site}/api/paystack/webhook</code>
        </p>
      )}
      <HealthRunner run={run} sendTest={sendTest} hasEmail={!!process.env.RESEND_API_KEY} />
    </main>
  );
}
