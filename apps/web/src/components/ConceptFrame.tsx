import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { loadCatalog, loadSteps, STEP_PATH } from "@/lib/content";
import { getMastery, getStepsDone } from "@/lib/progress";
import { Ring } from "./Ring";
import { StepTabs, type Step } from "./StepTabs";
import { TutorPanel } from "./TutorPanel";
import { SaveToList } from "./SaveToList";
import { ReportIssue } from "./ReportIssue";
import { Paywall } from "./Paywall";
import { isLocked } from "@/lib/gate";

const TUTOR_STEP = { explainer: "explain", derivation: "derivation", by_hand: "by hand", shape: "shapes", code: "code", quiz: "quiz" } as const;

const TILES = ["f-mint", "f-sky", "f-sun", "f-pink", "f-peach", "f-grape"];
const chev = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
);

/**
 * The page chrome shared by the by-hand, shapes, explain and quiz steps, as drawn on the canvas:
 * breadcrumb, mastery ring, title, what the concept builds on, the next concept, and the step tabs.
 */
export async function ConceptFrame({
  track,
  concept,
  active,
  children,
}: {
  track: string;
  concept: string;
  active: Step;
  children: (ctx: { signedIn: boolean; trackHref: string }) => ReactNode;
}) {
  const [catalog, session, steps] = await Promise.all([loadCatalog(), auth(), loadSteps(track, concept)]);
  const t = catalog.find((x) => x.id === track);
  const mod = t?.modules.find((m) => m.concepts.some((x) => x.id === concept));
  const c = mod?.concepts.find((x) => x.id === concept);
  if (!t || !mod || !c || !steps.includes(active)) notFound();
  const [done, mastery] = session ? await Promise.all([getStepsDone(session.user.id, track, concept), getMastery(session.user.id, catalog)]) : [null, null];

  const all = catalog.flatMap((tr) => tr.modules.flatMap((m) => m.concepts.map((x) => ({ track: tr, concept: x }))));
  const here = all.findIndex((x) => x.track.id === track && x.concept.id === concept);
  const next = here >= 0 ? all[here + 1] : undefined;
  const titleOf = new Map(t.modules.flatMap((m) => m.concepts).map((x) => [x.id, x.title]));
  const pct = mastery?.concepts.get(`${track}/${concept}`) ?? 0;
  const builds = c.prerequisites.filter((p) => titleOf.has(p));

  return (
    <main style={{ minHeight: "calc(100vh - 62px)", display: "flex", flexDirection: "column" }}>
      <div className="concept-head" style={{ padding: "16px 28px 0", display: "flex", flexDirection: "column", gap: 12, background: "var(--panel)", borderBottom: "1px solid var(--line)" }}>
        <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, flexWrap: "wrap" }}>
          <span className={`fill ${TILES[(t.order - 1) % TILES.length]}`} style={{ padding: "2px 8px" }}>{t.order}</span>
          <Link href={`/learn/${track}`} style={{ color: "var(--muted)", textDecoration: "none" }}>{t.title}</Link>
          {chev}
          <Link href={`/learn/${track}`} style={{ color: "var(--muted)", textDecoration: "none" }}>{mod.title}</Link>
          {chev}
          <span aria-current="page" style={{ fontWeight: 700 }}>{c.title}</span>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <Ring percent={pct} size={58} label={`${pct}% mastery of ${c.title}`} />
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "1 1 360px", minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: 30, lineHeight: "36px", fontWeight: 800, letterSpacing: "-0.02em" }}>{c.title}</h1>
            {builds.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span className="muted" style={{ fontSize: 13, marginRight: 2 }}>Builds on</span>
                {builds.map((p) => {
                  const ok = (mastery?.concepts.get(`${track}/${p}`) ?? 0) >= 80;
                  return (
                    <Link key={p} href={`/learn/${track}/${p}/explain`} className="chip" style={{ textDecoration: "none" }}>
                      {ok && (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                      )}
                      {titleOf.get(p)}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          <div className="concept-actions" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <Link href={`/discuss/${track}/${concept}`} className="btn btn-secondary btn-sm">Discuss</Link>
          <ReportIssue track={track} concept={concept} step={TUTOR_STEP[active as keyof typeof TUTOR_STEP] ?? "explain"} signedIn={Boolean(session)} />
          <SaveToList track={track} concept={concept} signedIn={Boolean(session)} />
          <TutorPanel track={track} concept={concept} step={TUTOR_STEP[active as keyof typeof TUTOR_STEP] ?? "explain"} signedIn={Boolean(session)} />
          {next && (
            <Link href={`/learn/${next.track.id}/${next.concept.id}${STEP_PATH[next.concept.firstStep]}`} className="btn btn-secondary">
              Next concept: {next.concept.title}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          )}
          </div>
        </div>
        <StepTabs track={track} concept={concept} steps={steps} active={active} done={done} />
      </div>
      {active !== "explainer" && (await isLocked(track, session?.user?.id)) ? (
        <Paywall title={c.title} trackTitle={t.title} signedIn={Boolean(session)} freeHref="/learn" />
      ) : (
        children({ signedIn: Boolean(session), trackHref: `/learn/${track}` })
      )}
    </main>
  );
}
