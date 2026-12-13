import { notFound } from "next/navigation";
import { MockAssessment } from "@/components/MockAssessment";
import { loadAssessment, loadCatalog } from "@/lib/content";
import { publicAssessment } from "@/lib/exercisePublic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const mock = await loadAssessment(id);
  return { title: mock ? `${mock.title} | NopelO` : "Not found | NopelO" };
}

export default async function MockPage({ params }: { params: Params }) {
  const { id } = await params;
  const mock = await loadAssessment(id);
  if (!mock) notFound();
  const catalog = await loadCatalog();
  const titles: Record<string, string> = {};
  for (const t of catalog) for (const m of t.modules) for (const c of m.concepts) titles[`${t.id}/${c.id}`] = c.title;
  return <MockAssessment mock={publicAssessment(mock)} titles={titles} />;
}
