import "server-only";
import { loadCatalog } from "@/lib/content";
import { getAccess } from "@/lib/billing";
import { isProTrackOrder } from "@/lib/plans";

/** True when this learner may not use the hands-on steps of this track: it is a Pro track and they do not have Pro. */
export async function isLocked(track: string, userId: string | null | undefined): Promise<boolean> {
  const t = (await loadCatalog()).find((x) => x.id === track);
  if (!t || !isProTrackOrder(t.order)) return false;
  return !(await getAccess(userId)).pro;
}
