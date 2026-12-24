import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { certificates } from "@/db/schema";
import { cleanDisplayName, myCertificates } from "@/lib/certificates";
import { getAccess } from "@/lib/billing";

export const metadata = { title: "Certificates | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

async function save(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  const name = cleanDisplayName(String(formData.get("name") ?? ""));
  const isPublic = formData.get("public") === "on";
  await getDb().update(certificates).set({ isPublic, ...(name ? { displayName: name } : {}) }).where(and(eq(certificates.id, id), eq(certificates.userId, session.user.id)));
  revalidatePath("/certificates");
}

export default async function CertificatesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");
  const [list, access] = await Promise.all([myCertificates(session.user.id), getAccess(session.user.id)]);
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 80px", display: "flex", flexDirection: "column", gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: 30 }}>Your certificates</h1>
      <p className="muted" style={{ margin: 0, lineHeight: "24px" }}>
        Finish every concept in a Pro track, or the capstone, and you earn a certificate for it. It starts private. Switch it to public to share the link, for example on LinkedIn.
      </p>
      {list.length === 0 && (
        <div className="well" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          <span>No certificates yet.</span>
          <span className="muted" style={{ fontSize: 14 }}>{access.pro ? "Complete a track to earn your first." : "Certificates come with Pro, for every Pro track and the capstone."}</span>
          <Link href={access.pro ? "/learn" : "/pricing"} className="btn btn-secondary btn-sm" style={{ alignSelf: "flex-start" }}>{access.pro ? "Open the roadmap" : "See Pro"}</Link>
        </div>
      )}
      {list.map((c) => (
        <section key={c.id} className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <strong style={{ fontSize: 18 }}>{c.trackTitle}</strong>
            <span className="chip">{c.isPublic ? "Public" : "Private"}</span>
          </div>
          <form action={save} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input type="hidden" name="id" value={c.id} />
            <label className="field">
              <span className="lbl">Name on the certificate</span>
              <input className="input" name="name" defaultValue={c.displayName} maxLength={60} />
            </label>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
              <input type="checkbox" name="public" defaultChecked={c.isPublic} />
              Anyone with the link can see this certificate
            </label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-primary btn-sm">Save</button>
              <Link href={`/certificates/${c.id}`} className="btn btn-secondary btn-sm">View</Link>
            </div>
          </form>
          {c.isPublic && <code className="mono muted" style={{ fontSize: 12, wordBreak: "break-all" }}>/certificates/{c.id}</code>}
        </section>
      ))}
      {list.length > 0 && <p className="muted" style={{ margin: 0, fontSize: 13 }}>For a PDF, open a certificate with View and choose Print or save as PDF.</p>}
    </main>
  );
}
