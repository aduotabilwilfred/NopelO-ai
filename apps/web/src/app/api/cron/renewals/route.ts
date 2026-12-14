import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { sendRenewalReminders } from "@/lib/renewals";

/** Run daily by a scheduler (Render cron job): `curl -X POST -H "authorization: Bearer $CRON_SECRET" https://nopelo.ai/api/cron/renewals`. */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await sendRenewalReminders());
}
