"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const MESSAGE: Record<string, string> = {
  invalid: "Check the title (5 to 120 characters) and the text (up to 4000).",
  solution: "Full solutions can’t be posted until you’ve solved this problem yourself. Describe where you’re stuck instead, or solve it first.",
  slow_down: "You’ve posted a lot this hour. Try again a little later.",
  not_found: "That post is gone.",
  sign_in: "Sign in to post.",
  network: "Could not reach the server. Try again.",
};

async function send(body: unknown): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/discuss", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: res.ok, error: data.error };
  } catch {
    return { ok: false, error: "network" };
  }
}

/** Start a thread about this problem. */
export function NewThreadForm({ track, concept, solved }: { track: string; concept: string; solved: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (!open) return <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Start a thread</button>;
  return (
    <form
      className="card"
      style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        const r = await send({ action: "thread", track, concept, title, body });
        setBusy(false);
        if (r.ok) { setOpen(false); setTitle(""); setBody(""); router.refresh(); }
        else setErr(MESSAGE[r.error ?? "network"] ?? MESSAGE.network);
      }}
    >
      <div className="field">
        <label className="lbl" htmlFor="th-title">Title</label>
        <input id="th-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="What are you stuck on?" autoComplete="off" />
      </div>
      <div className="field">
        <label className="lbl" htmlFor="th-body">Details</label>
        <textarea id="th-body" className="input" value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} rows={5} style={{ resize: "vertical", minHeight: 110, font: "inherit" }} />
        <span className="help">{solved ? "You’ve solved this one, so you can share code. Mark it clearly so others can skip it." : "Posts can’t include full solutions until you’ve solved the problem."} Plain text only.</span>
      </div>
      {err && <p role="alert" className="errtext" style={{ margin: 0 }}>{err}</p>}
      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit" className="btn btn-primary" disabled={busy || title.trim().length < 5 || !body.trim()}>Post</button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

type Reply = { id: string; author: string; mine: boolean; body: string; when: string; underReview: boolean };
export type ThreadProps = { id: string; author: string; mine: boolean; title: string; body: string; when: string; votes: number; voted: boolean; underReview: boolean; replies: Reply[]; signedIn: boolean };

/** One thread: its text, an upvote, replies, and report or delete. */
export function ThreadCard(t: ThreadProps) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function act(body: unknown, after?: () => void) {
    setErr("");
    const r = await send(body);
    if (r.ok) { after?.(); router.refresh(); } else setErr(MESSAGE[r.error ?? "network"] ?? MESSAGE.network);
    return r.ok;
  }
  const small = { fontSize: 13 } as const;
  return (
    <article id={`thread-${t.id}`} className="card" style={{ padding: 20, display: "flex", gap: 16, scrollMarginTop: 90 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: 44, flex: "none" }}>
        <button type="button" className="btn btn-secondary btn-sm btn-icon" aria-pressed={t.voted} aria-label={`${t.voted ? "Remove upvote from" : "Upvote"} ${t.title}`} disabled={!t.signedIn || t.mine} onClick={() => act({ action: "vote", threadId: t.id })} style={t.voted ? { background: "var(--accent)", color: "#1a1a2e" } : undefined}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
        </button>
        <span className="mono" style={{ fontWeight: 700 }}>{t.votes}</span>
      </div>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 18, lineHeight: "24px" }}>{t.title}</h3>
        <span className="muted" style={small}>{t.author} · {t.when}{t.underReview && " · under review, only you can see this"}</span>
        <p style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 15, lineHeight: "23px" }}>{t.body}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {t.signedIn && !t.mine && <button type="button" className="btn btn-ghost btn-sm" disabled={!!note} onClick={async () => { if (await act({ action: "report", targetId: t.id })) setNote("Reported. Thank you."); }}>{note || "Report"}</button>}
          {t.mine && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm("Delete this thread and its replies?")) void act({ action: "delete", targetId: t.id }); }}>Delete</button>}
        </div>
        {t.replies.length > 0 && (
          <ul aria-label="Replies" style={{ listStyle: "none", margin: 0, padding: "0 0 0 14px", borderLeft: "2px solid var(--line)", display: "flex", flexDirection: "column", gap: 12 }}>
            {t.replies.map((r) => (
              <li key={r.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="muted" style={small}>{r.author} · {r.when}{r.underReview && " · under review, only you can see this"}</span>
                <p style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 14, lineHeight: "21px" }}>{r.body}</p>
                <span style={{ display: "flex", gap: 8 }}>
                  {t.signedIn && !r.mine && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void act({ action: "report", targetId: r.id })}>Report</button>}
                  {r.mine && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm("Delete this reply?")) void act({ action: "delete", targetId: r.id }); }}>Delete</button>}
                </span>
              </li>
            ))}
          </ul>
        )}
        {t.signedIn && (
          <form
            onSubmit={async (e) => { e.preventDefault(); setBusy(true); await act({ action: "reply", threadId: t.id, body: reply }, () => setReply("")); setBusy(false); }}
            style={{ display: "flex", gap: 8, alignItems: "flex-start" }}
          >
            <label className="sr-only" htmlFor={`reply-${t.id}`}>Reply to {t.title}</label>
            <textarea id={`reply-${t.id}`} className="input" value={reply} onChange={(e) => setReply(e.target.value)} maxLength={4000} rows={2} placeholder="Write a reply" style={{ flex: 1, minWidth: 0, resize: "vertical", font: "inherit", minHeight: 44 }} />
            <button type="submit" className="btn btn-secondary btn-sm" disabled={busy || !reply.trim()}>Reply</button>
          </form>
        )}
        {err && <p role="alert" className="errtext" style={{ margin: 0, fontSize: 13 }}>{err}</p>}
      </div>
    </article>
  );
}
