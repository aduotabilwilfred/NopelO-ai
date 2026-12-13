import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { PlacementCheck } from "@/components/PlacementCheck";
import { loadAssessment, loadCatalog } from "@/lib/content";
import { publicAssessment } from "@/lib/exercisePublic";

export const metadata: Metadata = { title: "Placement check | NopelO" };

export default async function PlacementPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const spec = await loadAssessment("placement");
  if (!spec) redirect("/dashboard");
  const catalog = await loadCatalog();
  const trackTitles = Object.fromEntries(catalog.map((t) => [t.id, t.title]));
  return <PlacementCheck questions={publicAssessment(spec).questions.map((q) => (q.type === "mc" ? { prompt: q.prompt, options: q.options, track: trackTitles[q.track] ?? q.track } : null)).filter((q): q is NonNullable<typeof q> => q !== null)} />;
}
