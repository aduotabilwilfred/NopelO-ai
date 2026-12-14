import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { startStudentVerification } from "@/lib/student";

const body = z.object({ email: z.string().max(200) });

/** Sends a confirmation link to a school email. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  try {
    const result = await startStudentVerification(session.user.id, parsed.data.email);
    if (result !== "sent") return NextResponse.json({ error: result }, { status: result === "too_soon" ? 429 : 400 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("student verification email failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "email_failed" }, { status: 503 });
  }
}
