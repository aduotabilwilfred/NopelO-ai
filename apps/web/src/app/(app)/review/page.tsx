import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { ReviewSession } from "@/components/ReviewSession";
import { loadReviewSession } from "@/lib/review";

export const metadata: Metadata = { title: "Review | NopelO" };
export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const { items, due } = await loadReviewSession(session.user.id);
  return <ReviewSession items={items} due={due} />;
}
