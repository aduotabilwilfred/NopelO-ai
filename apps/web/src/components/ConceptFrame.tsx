import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { loadCatalog, loadSteps } from "@/lib/content";
import { getStepsDone } from "@/lib/progress";
import { StepTabs, type Step } from "./StepTabs";

/** The page chrome shared by the by-hand and quiz steps: breadcrumb, title and the step tabs. */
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
  const c = t?.modules.flatMap((m) => m.concepts).find((x) => x.id === concept);
  if (!t || !c || !steps.includes(active)) notFound();
  const done = session ? await getStepsDone(session.user.id, track, concept) : null;
  return (
    <main style={{ minHeight: "calc(100vh - 62px)", display: "flex", flexDirection: "column" }}>
      <div style={{ maxWidth: 980, margin: "0 auto", width: "100%", padding: "24px 28px 0" }}>
        <nav aria-label="Breadcrumb" style={{ display: "flex", gap: 8, fontSize: 14 }} className="muted">
          <Link href="/learn">Roadmap</Link>
          <span>/</span>
          <Link href={`/learn/${track}`}>{t.title}</Link>
          <span>/</span>
          <span aria-current="page" style={{ color: "var(--ink)" }}>{c.title}</span>
        </nav>
        <h1 style={{ margin: "10px 0 14px", fontSize: 32, lineHeight: "38px" }}>{c.title}</h1>
        <StepTabs track={track} concept={concept} steps={steps} active={active} done={done} />
      </div>
      {children({ signedIn: Boolean(session), trackHref: `/learn/${track}` })}
    </main>
  );
}
