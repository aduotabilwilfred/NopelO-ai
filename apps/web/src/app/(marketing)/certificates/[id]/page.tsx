import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { PrintButton } from "@/components/PrintButton";
import { CertificateSheet } from "@/components/CertificateSheet";
import { certificateForViewer } from "@/lib/certificates";

type Params = Promise<{ id: string }>;
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const c = await certificateForViewer(id, null);
  return c ? { title: `${c.displayName}: ${c.trackTitle} | NopelO`, description: `${c.displayName} completed the ${c.trackTitle} track on NopelO.`, twitter: { card: "summary_large_image" } } : { title: "Certificate | NopelO", robots: { index: false } };
}

export default async function CertificatePage({ params }: { params: Params }) {
  const { id } = await params;
  const session = await auth();
  const c = await certificateForViewer(id, session?.user?.id ?? null);
  if (!c) notFound();
  return (
    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "40px 20px 80px" }}>
      <CertificateSheet name={c.displayName} trackTitle={c.trackTitle} concepts={c.concepts} issuedAt={c.issuedAt} />
      <p className="muted no-print" style={{ margin: 0, fontSize: 13, maxWidth: 560, textAlign: "center" }}>
        Issued by NopelO for finishing this track. It is a record of completed practice, not an accredited qualification.
      </p>
      <div className="no-print" style={{ display: "flex", gap: 10 }}>
        <a href={`/certificates/${c.id}/pdf`} className="btn btn-primary btn-sm" data-testid="cert-pdf">Download PDF</a>
        <PrintButton />
        {c.mine && <Link href="/certificates" className="btn btn-secondary btn-sm">Manage</Link>}
      </div>
    </main>
  );
}
