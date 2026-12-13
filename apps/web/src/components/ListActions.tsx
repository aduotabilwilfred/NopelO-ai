"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

async function post(body: unknown): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const res = await fetch("/api/lists", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    return { ok: res.ok, ...data };
  } catch {
    return { ok: false, error: "network" };
  }
}
const MESSAGE: Record<string, string> = { limit: "You have reached the limit for lists.", invalid: "Give the list a name of 1 to 40 characters.", network: "Could not reach the server. Try again." };

/** Name and create a list of your own. */
export function NewListForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        const r = await post({ action: "create", name });
        setBusy(false);
        if (r.ok && r.id) router.push(`/lists/${r.id}`);
        else setErr(MESSAGE[r.error ?? "network"] ?? MESSAGE.network);
      }}
      style={{ display: "flex", flexDirection: "column", gap: 8 }}
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <label className="sr-only" htmlFor="new-list-name">List name</label>
        <input id="new-list-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Name a new list" autoComplete="off" style={{ flex: "1 1 220px", minHeight: 44 }} />
        <button type="submit" className="btn btn-primary" disabled={busy || !name.trim()}>Create list</button>
      </div>
      {err && <p role="alert" className="errtext" style={{ margin: 0 }}>{err}</p>}
    </form>
  );
}

/** Remove one concept from a list of your own. */
export function RemoveItemButton({ listId, track, concept, title }: { listId: string; track: string; concept: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      disabled={busy}
      aria-label={`Remove ${title} from this list`}
      onClick={async () => {
        setBusy(true);
        await post({ action: "remove", listId, track, concept });
        setBusy(false);
        router.refresh();
      }}
    >
      Remove
    </button>
  );
}

/** Delete a whole list of your own, after one confirm click. */
export function DeleteListButton({ listId }: { listId: string }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!sure) return <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSure(true)}>Delete list</button>;
  return (
    <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
      <span className="muted" style={{ fontSize: 13 }}>Delete this list for good?</span>
      <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={async () => { setBusy(true); const r = await post({ action: "delete", listId }); if (r.ok) router.push("/lists"); else setBusy(false); }}>Yes, delete</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSure(false)}>Keep</button>
    </span>
  );
}
