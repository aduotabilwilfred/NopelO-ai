import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { GoalPicker } from "@/components/GoalPicker";
import { getProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Welcome | NopelO" };

export default async function GoalPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const profile = await getProfile(session.user.id);
  const first = (profile?.name ?? "").split(/\s+/)[0] || "there";
  return <GoalPicker first={first} initial={profile?.goal ?? null} sawFirstExercise={false} />;
}
