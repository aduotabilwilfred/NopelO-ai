/** Student discount rules that need no database. */
export const STUDENT_PERCENT = 40;
export const STUDENT_VALID_DAYS = 365;
/** The discount is for the monthly and annual plans; lifetime keeps its price. */
export const STUDENT_PLANS = ["monthly", "yearly"] as const;
export const studentPlanEligible = (plan: string): boolean => (STUDENT_PLANS as readonly string[]).includes(plan);

const FREE_MAIL = new Set(["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "proton.me", "protonmail.com", "live.com", "aol.com", "mail.com"]);

/**
 * A school address ends in .edu, .edu.xx or .ac.xx (for example .edu.ng, .edu.gh, .ac.uk, .ac.za), or in a domain
 * a moderator listed in STUDENT_EMAIL_DOMAINS (comma separated, for schools that use something else).
 */
export function isStudentEmail(raw: string, extraDomains: string[] = []): boolean {
  const email = raw.trim().toLowerCase();
  const m = /^[^\s@]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/.exec(email);
  if (!m) return false;
  const domain = m[1]!;
  if (FREE_MAIL.has(domain)) return false;
  if (extraDomains.some((d) => d && (domain === d || domain.endsWith("." + d)))) return true;
  return /(^|\.)edu$/.test(domain) || /(^|\.)(edu|ac)\.[a-z]{2}$/.test(domain);
}

export function studentDiscountCents(cents: number): number {
  return Math.round((cents * (100 - STUDENT_PERCENT)) / 100);
}

/** Verified students get the discount until `validUntil`. */
export function studentActive(validUntil: Date | null | undefined, now: Date): boolean {
  return Boolean(validUntil && validUntil.getTime() > now.getTime());
}

export type TrialRow = { plan: string; status: string };
/** A trial is for someone who has never paid and never had one. Lifetime owners and anyone who has paid are never offered it. */
export function trialEligibleFrom(rows: TrialRow[]): boolean {
  if (rows.some((r) => r.plan === "trial")) return false;
  return !rows.some((r) => r.status === "paid");
}
