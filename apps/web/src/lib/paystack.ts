import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** A thin Paystack client. PAYSTACK_SECRET_KEY is required; PAYSTACK_API_URL exists only so tests can point at a fake. */
const base = () => (process.env.PAYSTACK_API_URL ?? "https://api.paystack.co").replace(/\/$/, "");

export class PaystackError extends Error {}

function key(): string {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new PaystackError("PAYSTACK_SECRET_KEY is not set");
  return k;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${base()}${path}`, { ...init, headers: { authorization: `Bearer ${key()}`, "content-type": "application/json" }, signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new PaystackError("Paystack did not respond");
  }
  const body = (await res.json().catch(() => null)) as { status?: boolean; data?: T; message?: string } | null;
  if (!res.ok || !body?.status || body.data === undefined) throw new PaystackError(body?.message ?? `Paystack returned ${res.status}`);
  return body.data;
}

export async function initializeTransaction(args: { email: string; amountCents: number; currency: string; reference: string; callbackUrl: string; plan: string }) {
  return call<{ authorization_url: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ email: args.email, amount: args.amountCents, currency: args.currency, reference: args.reference, callback_url: args.callbackUrl, metadata: { plan: args.plan } }),
  });
}

export type Verified = { status: string; reference: string; amount: number; currency: string };
export async function verifyTransaction(reference: string): Promise<Verified> {
  return call<Verified>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** Paystack signs each webhook body with HMAC-SHA512 of the raw bytes, using the secret key. */
export function validSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const expected = createHmac("sha512", key()).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Asks Paystack to return a whole charge to the learner's card or wallet. Paystack finishes it later and says so on `refund.processed`. */
export async function createRefund(reference: string): Promise<{ status: string }> {
  return call<{ status: string }>("/refund", { method: "POST", body: JSON.stringify({ transaction: reference }) });
}
