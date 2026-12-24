import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { finishInterview, getInterview } from "@/lib/interview";

/** Ends an interview early. Items not reached stay unanswered. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  const { id } = await params;
  if (!(await getInterview(session.user.id, id))) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await finishInterview(session.user.id, id);
  return NextResponse.json({ done: true });
}
