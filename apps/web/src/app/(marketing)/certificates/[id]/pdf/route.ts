import { auth } from "@/auth";
import { certificateForViewer } from "@/lib/certificates";
import { pdfFileName } from "@/lib/certificateLayout";
import { makeCertificatePdf } from "@/lib/certificatePdf";

export const dynamic = "force-dynamic";

/** The certificate as a PDF. Same visibility rule as the page: public ones for anyone, private ones for the owner only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const c = await certificateForViewer(id, session?.user?.id ?? null);
  if (!c) return new Response("Not found", { status: 404 });
  const base = (process.env.AUTH_URL ?? "https://nopelo.ai").replace(/\/$/, "");
  const bytes = await makeCertificatePdf({ name: c.displayName, trackTitle: c.trackTitle, concepts: c.concepts, issuedAt: c.issuedAt, verifyUrl: c.isPublic ? `${base}/certificates/${c.id}` : null });
  return new Response(Buffer.from(bytes), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${pdfFileName(c.trackTitle)}"`, "cache-control": "private, no-store" } });
}
