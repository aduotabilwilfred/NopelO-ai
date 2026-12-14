import Link from "next/link";
import { auth } from "@/auth";
import { signOutAction } from "@/auth/actions";
import { getActivity } from "@/lib/activity";
import { getProgress, totalXp } from "@/lib/progress";
import { loadCatalog, STEP_PATH } from "@/lib/content";
import { HeaderSearch } from "./HeaderSearch";
import { Logo } from "./Logo";
import { BottomNav } from "./BottomNav";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

const star = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#ffd84d" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />
  </svg>
);

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export async function AppHeader() {
  const session = await auth();
  const catalogAll = await loadCatalog();
  const searchItems = catalogAll.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => ({ title: c.title, track: t.title, href: `/learn/${t.id}/${c.id}${STEP_PATH[c.firstStep]}` }))));
  let xp: number | null = null;
  let streak = 0;
  if (session) {
    const [catalog, progress, activity] = await Promise.all([Promise.resolve(catalogAll), getProgress(session.user.id), getActivity(session.user.id)]);
    xp = totalXp(catalog, progress.solved, progress.mockXp, progress.hintCost);
    streak = activity.streak;
  }
  return (
    <>
    <header className="app-header" style={{ flexWrap: "wrap" }}>
      <Logo />
      <span className="m-hide" style={{ display: "contents" }}><NavLinks /></span>
      <span style={{ flex: 1 }} />
      <span className="m-hide" style={{ display: "contents" }}><HeaderSearch items={searchItems} /></span>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {xp !== null && (
          <span className="statpill" title="Days in a row you practised" style={{ background: "var(--accent-soft)" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--brand)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.3 1 2 1.8 2.2C10.5 8 11 5.5 12 3z" /></svg>
            {streak} {streak === 1 ? "day" : "days"}
          </span>
        )}
        {xp !== null && (
          <span className="statpill m-hide" title="Experience points">
            {star}
            {xp.toLocaleString("en")} XP
          </span>
        )}
        <ThemeToggle />
        {session ? (
          <>
            <Link href="/dashboard" className="avatar" aria-label={`${session.user.name}, your dashboard`}>
              {initials(session.user.name ?? "")}
            </Link>
            <Link href="/settings" className="btn btn-ghost btn-sm m-hide">
              Settings
            </Link>
            <form action={signOutAction} className="m-hide">
              <button type="submit" className="btn btn-ghost btn-sm">
                Sign out
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/sign-in" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link href="/sign-up" className="btn btn-primary btn-sm">
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
      {session && <BottomNav />}
    </>
  );
}
