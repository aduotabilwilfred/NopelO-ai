import { NextResponse } from "next/server";

/** A tiny reply the offline banner uses to tell whether the connection is back. */
export function GET() {
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
