import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { InterviewReport } from "@/components/InterviewReport";
import { InterviewRoom } from "@/components/InterviewRoom";
import { finishInterview, getInterview, interviewReport, roomItem } from "@/lib/interview";

export const metadata: Metadata = { title: "Interview | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function InterviewRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const { id } = await params;
  const found = await getInterview(session.user.id, id);
  if (!found) notFound();
  const { row, answers } = found;
  if (row.status === "open" && answers.length < row.items.length) {
    const item = await roomItem(row.items[answers.length]);
    // The key gives each item a fresh room, so nothing typed for one shows up in the next.
    return <InterviewRoom key={answers.length} id={row.id} position={answers.length} total={row.items.length} item={item} />;
  }
  // The last answer was stored but closing was cut off: close it now.
  if (row.status === "open") await finishInterview(session.user.id, id);
  return <InterviewReport report={await interviewReport(row, answers)} />;
}
