import Link from "next/link";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { dismissReports, isModerator, removeAsModerator, reportedPosts } from "@/lib/moderation";
import { HIDE_AT_REPORTS } from "@/lib/discussMath";

export const metadata = { title: "Moderation | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

async function act(formData: FormData) {
  "use server";
  const session = await auth();
  if (!isModerator(session?.user?.email)) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  if (formData.get("do") === "remove") await removeAsModerator(id);
  else await dismissReports(id);
  revalidatePath("/admin/discuss");
}

export default async function ModerationPage() {
  const session = await auth();
  if (!isModerator(session?.user?.email)) notFound();
  const posts = await reportedPosts();
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 28 }}>Reported posts</h1>
      <p className="muted" style={{ margin: 0 }}>Posts are hidden from other learners at {HIDE_AT_REPORTS} reports. Keep a post to clear its reports, or remove it for good.</p>
      {posts.length === 0 && <p className="well" style={{ padding: 16, margin: 0 }}>Nothing has been reported.</p>}
      {posts.map((p) => (
        <article key={p.id} className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", fontSize: 13 }}>
            <span className="chip">{p.reports} {p.reports === 1 ? "report" : "reports"}</span>
            {p.reports >= HIDE_AT_REPORTS && <span className="chip">Hidden</span>}
            <span className="muted">{p.kind === "thread" ? "Thread" : "Reply"} by {p.author}</span>
            <Link href={`/discuss/${p.track}/${p.concept}`} className="muted">{p.track} / {p.concept}</Link>
          </div>
          {p.title && <strong>{p.title}</strong>}
          <p style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 14, lineHeight: "21px" }}>{p.body}</p>
          <form action={act} style={{ display: "flex", gap: 8 }}>
            <input type="hidden" name="id" value={p.id} />
            <button type="submit" name="do" value="keep" className="btn btn-secondary btn-sm">Keep it</button>
            <button type="submit" name="do" value="remove" className="btn btn-danger btn-sm">Remove</button>
          </form>
        </article>
      ))}
    </main>
  );
}
