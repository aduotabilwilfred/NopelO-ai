import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { isModerator } from "@/lib/moderation";
import { createPromo, listPromos, setPromoActive } from "@/lib/promo";
import { MAX_PROMO_PERCENT, normalizeCode } from "@/lib/plans";

export const metadata = { title: "Promo codes | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

async function create(formData: FormData) {
  "use server";
  const session = await auth();
  if (!isModerator(session?.user?.email)) return;
  const max = String(formData.get("max") ?? "").trim();
  const days = String(formData.get("days") ?? "").trim();
  await createPromo({
    code: String(formData.get("code") ?? ""),
    percentOff: Number(formData.get("percent")),
    maxUses: max ? Number(max) : null,
    expiresAt: days && Number(days) > 0 ? new Date(Date.now() + Number(days) * 86_400_000) : null,
    note: String(formData.get("note") ?? "").trim().slice(0, 120) || null,
  });
  revalidatePath("/admin/promos");
}

async function toggle(formData: FormData) {
  "use server";
  const session = await auth();
  if (!isModerator(session?.user?.email)) return;
  const code = normalizeCode(formData.get("code"));
  if (code) await setPromoActive(code, formData.get("to") === "on");
  revalidatePath("/admin/promos");
}

export default async function PromosPage() {
  const session = await auth();
  if (!isModerator(session?.user?.email)) notFound();
  const codes = await listPromos();
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 28 }}>Promo codes</h1>
      <p className="muted" style={{ margin: 0 }}>A code takes a percentage off one payment (up to {MAX_PROMO_PERCENT}%). Each learner can use a code once. Uses count only payments that went through.</p>
      <form action={create} className="card" style={{ padding: 18, display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", alignItems: "end" }}>
        <label className="field"><span className="lbl">Code</span><input className="input" name="code" placeholder="STUDENT40" required /></label>
        <label className="field"><span className="lbl">Percent off</span><input className="input" name="percent" type="number" min={1} max={MAX_PROMO_PERCENT} defaultValue={40} required /></label>
        <label className="field"><span className="lbl">Max uses (blank = no limit)</span><input className="input" name="max" type="number" min={1} /></label>
        <label className="field"><span className="lbl">Valid for days (blank = no end)</span><input className="input" name="days" type="number" min={1} /></label>
        <label className="field" style={{ gridColumn: "1 / -1" }}><span className="lbl">Note (only you see it)</span><input className="input" name="note" maxLength={120} /></label>
        <button type="submit" className="btn btn-primary">Create code</button>
      </form>
      {codes.length === 0 && <p className="well" style={{ padding: 16, margin: 0 }}>No codes yet.</p>}
      {codes.map((c) => (
        <article key={c.code} className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }} data-testid="promo-row">
          <strong className="mono">{c.code}</strong>
          <span className="chip">{c.percentOff}% off</span>
          <span className="muted" style={{ fontSize: 14 }}>{c.uses}{c.maxUses !== null ? ` of ${c.maxUses}` : ""} used{c.expiresAt ? ` · ends ${c.expiresAt.toLocaleDateString("en-GB")}` : ""}{c.note ? ` · ${c.note}` : ""}</span>
          <form action={toggle} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <input type="hidden" name="code" value={c.code} />
            <input type="hidden" name="to" value={c.active ? "off" : "on"} />
            <span className={`onoff-label ${c.active ? "on" : "off"}`} aria-hidden="true">{c.active ? "On" : "Off"}</span>
            <button type="submit" role="switch" aria-checked={c.active} aria-label={`Code ${c.code} is ${c.active ? "on" : "off"}. Click to turn it ${c.active ? "off" : "on"}.`} className="toggle onoff" />
          </form>
        </article>
      ))}
    </main>
  );
}
