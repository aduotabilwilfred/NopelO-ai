import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

export type Profile = {
  name: string;
  email: string;
  country: string | null;
  goal: string | null;
  startTrack: string | null;
  placementScore: number | null;
  onboardingDone: boolean;
};

export async function getProfile(userId: string): Promise<Profile | null> {
  const [u] = await getDb().select().from(users).where(eq(users.id, userId)).limit(1);
  if (!u) return null;
  return { name: u.name, email: u.email, country: u.country, goal: u.goal, startTrack: u.startTrack, placementScore: u.placementScore, onboardingDone: u.onboardingDoneAt !== null };
}
