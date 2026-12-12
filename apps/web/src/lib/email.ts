import "server-only";

type Message = { to: string; subject: string; text: string };

/**
 * Sends one email through Resend (https://resend.com). Needs RESEND_API_KEY and EMAIL_FROM.
 * In development with no key, the message is printed to the server log instead, so flows can be tried
 * without an email account. In production with no key it throws, so the problem is visible in the logs.
 */
export async function sendEmail({ to, subject, text }: Message): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    console.log(`\n[email:dev] To: ${to}\n[email:dev] Subject: ${subject}\n[email:dev]\n${text}\n`);
    return;
  }
  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is not set");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
}
