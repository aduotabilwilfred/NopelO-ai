import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { isModerator } from "@/lib/moderation";
import { approveRefund, declineRefund, listRefunds } from "@/lib/refunds";
import { isPlanId, PLANS } from "@/lib/plans";

export const metadata = { title: "Refunds | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

async function approve(formData: FormData) {
  "use server";
  const session = await auth();
  if (!isModerator(session?.user?.email)) return;
  await approveRefund(String(formData.get("id") ?? ""), session!.user.email!);
  revalidatePath("/admin/refunds");
}

async function decline(formData: FormData) {
  "use server";
  const session = await auth();
  if (!isModerator(session?.user?.email)) return;
  await declineRefund(String(formData.get("id") ?? ""), session!.user.email!, String(formData.get("note") ?? ""));
  revalidatePath("/admin/refunds");
}

export default async function RefundsPage() {
  const session = await auth();
  if (!isModerator(session?.user?.email)) notFound();
  const items = await listRefunds();
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 28 }}>Refunds</h1>
      <p className="muted" style={{ margin: 0 }}>Learners can ask for a full refund within 14 days of paying. Approving sends the money back through Paystack, ends the Pro time that payment bought, and emails the learner. If Paystack refuses, the request stays open so you can try again.</p>
      {items.length === 0 && <p className="well" style={{ padding: 16, margin: 0 }}>No refund requests.</p>}
      {items.map((r) => {
        const open = r.status === "requested" || r.status === "failed";
        return (
          <article key={r.id} className="card" style={{ padding: 16, display: "grid", gap: 10 }} data-testid="refund-row" data-status={r.status}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <strong>{r.name}</strong>
              <span className="muted" style={{ fontSize: 14 }}>{r.email}</span>
              <span className="chip">{isPlanId(r.plan) ? PLANS[r.plan].label : r.plan} · ${(r.amountCents / 100).toFixed(2)}</span>
              <span className={`fill ${open ? "f-sun" : ""}`} style={{ marginLeft: "auto" }}>{r.status}</span>
            </div>
            <p style={{ margin: 0, fontSize: 14 }}>{r.reason}</p>
            <p className="muted mono" style={{ margin: 0, fontSize: 12 }}>{r.reference} · paid {r.paidAt ? fmt(r.paidAt) : "?"} · asked {fmt(r.createdAt)}{r.note ? ` · ${r.note}` : ""}</p>
            {open && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end" }}>
                <form action={approve}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className="btn btn-primary btn-sm" data-testid="approve">{r.status === "failed" ? "Retry refund" : "Approve and refund"}</button>
                </form>
                <form action={decline} style={{ display: "flex", gap: 8, alignItems: "end", flex: 1, minWidth: 240 }}>
                  <input type="hidden" name="id" value={r.id} />
                  <label className="field" style={{ flex: 1 }}><span className="lbl">Reason for the learner</span><input className="input" name="note" maxLength={300} placeholder="Shown to the learner" /></label>
                  <button type="submit" className="btn btn-secondary btn-sm" data-testid="decline">Decline</button>
                </form>
              </div>
            )}
          </article>
        );
      })}
    </main>
  );
}
