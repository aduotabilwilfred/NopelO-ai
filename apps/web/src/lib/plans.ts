/** What Pro costs and how long a payment buys. Prices are US dollars; Paystack takes the smallest unit (cents). */
export type PlanId = "monthly" | "yearly" | "lifetime";

export const PLANS: Record<PlanId, { label: string; usd: number; days: number | null; per: string }> = {
  monthly: { label: "Monthly", usd: 12, days: 31, per: "/ month" },
  yearly: { label: "Annual", usd: 96, days: 366, per: "/ year" },
  lifetime: { label: "Lifetime", usd: 249, days: null, per: "once" },
};

export const isPlanId = (v: unknown): v is PlanId => typeof v === "string" && v in PLANS;
export const amountInCents = (plan: PlanId) => PLANS[plan].usd * 100;

export type Access = { pro: boolean; lifetime: boolean; until: Date | null };

/** Paying again before the end adds time on top of what is left. Returns the new end, or null for lifetime. */
export function extendUntil(plan: PlanId, currentUntil: Date | null, now: Date): Date | null {
  const days = PLANS[plan].days;
  if (days === null) return null;
  const start = currentUntil && currentUntil.getTime() > now.getTime() ? currentUntil : now;
  return new Date(start.getTime() + days * 86_400_000);
}

/** Work out access from a learner's settled payments (lifetime wins; otherwise the latest end date). */
export function accessFrom(paid: { plan: PlanId; accessUntil: Date | null }[], now: Date): Access {
  if (paid.some((p) => p.plan === "lifetime")) return { pro: true, lifetime: true, until: null };
  const ends = paid.map((p) => p.accessUntil).filter((d): d is Date => d !== null);
  const latest = ends.length ? new Date(Math.max(...ends.map((d) => d.getTime()))) : null;
  return { pro: latest !== null && latest.getTime() > now.getTime(), lifetime: false, until: latest };
}

/** Tracks from the fourth on need Pro (the same rule the roadmap labels use). */
export const FREE_TRACK_COUNT = 3;
export const isProTrackOrder = (order: number) => order > FREE_TRACK_COUNT;

/** Whole days of Pro left, rounded up; null for lifetime or no access. */
export function daysLeft(until: Date | null, now: Date): number | null {
  if (!until || until.getTime() <= now.getTime()) return null;
  return Math.ceil((until.getTime() - now.getTime()) / 86_400_000);
}
