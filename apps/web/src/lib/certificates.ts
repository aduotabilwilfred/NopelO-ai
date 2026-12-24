import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { certificates, users } from "@/db/schema";
import { getAccess } from "./billing";
import { certificateWording } from "./certificateLayout";
import { loadCatalog } from "./content";
import { isProTrackOrder } from "./plans";

/**
 * Issues the certificate for a track the learner has just completed. Pro tracks only, and only while they have Pro.
 * Once issued it stays, even if Pro later ends. Safe to call again: a learner gets one per track.
 */
export async function issueCertificate(userId: string, track: string): Promise<string | null> {
  const catalog = await loadCatalog();
  const t = catalog.find((x) => x.id === track);
  if (!t || !isProTrackOrder(t.order)) return null;
  const db = getDb();
  const [have] = await db.select({ id: certificates.id }).from(certificates).where(and(eq(certificates.userId, userId), eq(certificates.track, track)));
  if (have) return have.id;
  if (!(await getAccess(userId)).pro) return null;
  const [u] = await db.select({ name: users.name }).from(users).where(eq(users.id, userId));
  if (!u) return null;
  const [row] = await db
    .insert(certificates)
    .values({ userId, track, trackTitle: t.title, displayName: u.name, concepts: t.modules.reduce((n, m) => n + m.concepts.length, 0) })
    .onConflictDoNothing()
    .returning({ id: certificates.id });
  return row?.id ?? null;
}

export const myCertificates = (userId: string) => getDb().select().from(certificates).where(eq(certificates.userId, userId)).orderBy(desc(certificates.issuedAt));

/** What a visitor may see: only public ones, and only name, track and date. The owner can see theirs any time. */
export async function certificateForViewer(id: string, viewerId: string | null) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [c] = await getDb().select().from(certificates).where(eq(certificates.id, id));
  if (!c || (!c.isPublic && c.userId !== viewerId)) return null;
  const t = (await loadCatalog()).find((x) => x.id === c.track);
  const wording = certificateWording(t?.kind ?? "track", t?.modules.flatMap((m) => m.concepts.map((k) => k.steps)) ?? [], c.concepts);
  return { ...c, wording, mine: c.userId === viewerId };
}

export function cleanDisplayName(raw: string): string | null {
  const n = raw.replace(/\s+/g, " ").trim();
  return n.length >= 2 && n.length <= 60 ? n : null;
}
