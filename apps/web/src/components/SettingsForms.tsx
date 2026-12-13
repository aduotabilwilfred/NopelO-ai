"use client";

import { useActionState, useEffect, useState } from "react";
import { COUNTRIES, GOALS } from "@/lib/placementMath";
import { deleteAccountAction, saveProfileAction, type SettingsState } from "@/app/(app)/settings/actions";

const initial: SettingsState = {};

export function ProfileForm({ name, email, country, goal }: { name: string; email: string; country: string | null; goal: string | null }) {
  const [state, action, pending] = useActionState(saveProfileAction, initial);
  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <label className="field">
        <span className="lbl">Name</span>
        <input className={`input${state.fieldErrors?.name ? " err" : ""}`} name="name" defaultValue={name} autoComplete="name" required maxLength={60} />
        {state.fieldErrors?.name && <span role="alert" style={{ color: "var(--danger)", fontSize: 14 }}>{state.fieldErrors.name}</span>}
      </label>
      <label className="field">
        <span className="lbl">Email</span>
        <input className="input" value={email} readOnly aria-describedby="email-note" />
        <span id="email-note" className="muted" style={{ fontSize: 13 }}>Your email is how you sign in. It can’t be changed here yet.</span>
      </label>
      <label className="field">
        <span className="lbl">Country</span>
        <select className="input" name="country" defaultValue={country ?? ""}>
          <option value="">Prefer not to say</option>
          {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <fieldset style={{ border: 0, margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        <legend className="lbl" style={{ marginBottom: 6 }}>Goal</legend>
        {GOALS.map((g) => (
          <label key={g.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 14px", borderRadius: 14, border: "2px solid var(--line)", cursor: "pointer" }}>
            <input type="radio" name="goal" value={g.id} defaultChecked={goal === g.id} />
            <span>{g.title}</span>
          </label>
        ))}
        <span className="muted" style={{ fontSize: 13 }}>Shapes your recommendations.</span>
      </fieldset>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
        {state.ok && <span role="status" style={{ color: "var(--success)" }}>{state.ok}</span>}
        {state.error && <span role="alert" style={{ color: "var(--danger)" }}>{state.error}</span>}
      </div>
    </form>
  );
}

type Theme = "dark" | "light" | "system";
const seg = (on: boolean): React.CSSProperties => ({ padding: "8px 16px", borderRadius: 12, border: `2px solid ${on ? "var(--focus)" : "var(--line)"}`, background: on ? "var(--sunk)" : "var(--panel)", color: "var(--ink)", font: "600 15px 'Space Grotesk', sans-serif", cursor: "pointer" });

function read(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable; the setting still applies for this visit.
  }
}

/** Theme, code size and reduced motion. Kept in this browser only, and applied by the script in the root layout on every page. */
export function AppearanceForm() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [size, setSize] = useState("14");
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const t = read("nopelo-theme-pref", "");
    setTheme(t === "light" || t === "system" ? t : document.documentElement.dataset.theme === "light" ? "light" : "dark");
    setSize(read("nopelo-code-size", "14"));
    setCalm(read("nopelo-reduce-motion", "0") === "1");
  }, []);

  function pickTheme(t: Theme) {
    setTheme(t);
    const applied = t === "system" ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t;
    document.documentElement.dataset.theme = applied;
    write("nopelo-theme-pref", t);
    write("nopelo-theme", applied);
  }
  function pickSize(s: string) {
    setSize(s);
    document.documentElement.dataset.codeSize = s;
    write("nopelo-code-size", s);
  }
  function pickCalm(on: boolean) {
    setCalm(on);
    if (on) document.documentElement.dataset.reduceMotion = "1";
    else delete document.documentElement.dataset.reduceMotion;
    write("nopelo-reduce-motion", on ? "1" : "0");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div role="group" aria-labelledby="theme-l">
        <div id="theme-l" className="lbl">Theme</div>
        <p className="muted" style={{ margin: "2px 0 8px", fontSize: 14 }}>Dark is the default. Light works on every screen.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(["dark", "light", "system"] as Theme[]).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => pickTheme(t)} style={seg(theme === t)}>{t === "system" ? "Match system" : t === "dark" ? "Dark" : "Light"}</button>
          ))}
        </div>
      </div>
      <div role="group" aria-labelledby="size-l">
        <div id="size-l" className="lbl">Code font size</div>
        <p className="muted" style={{ margin: "2px 0 8px", fontSize: 14 }}>Editor and code blocks</p>
        <div style={{ display: "flex", gap: 8 }}>
          {["13", "14", "16"].map((s) => (
            <button key={s} type="button" aria-pressed={size === s} onClick={() => pickSize(s)} style={seg(size === s)}>{s} px</button>
          ))}
        </div>
      </div>
      <label style={{ display: "flex", gap: 12, alignItems: "center", cursor: "pointer" }}>
        <input type="checkbox" checked={calm} onChange={(e) => pickCalm(e.target.checked)} style={{ width: 20, height: 20 }} />
        <span>
          <strong>Reduce motion</strong>
          <span className="muted" style={{ display: "block", fontSize: 14 }}>Stops background animations. Quick feedback stays.</span>
        </span>
      </label>
    </div>
  );
}

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteAccountAction, initial);
  const [open, setOpen] = useState(false);
  if (!open)
    return <button type="button" className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => setOpen(true)}>Delete account</button>;
  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 380 }}>
      <label className="field">
        <span className="lbl">Type your password to confirm</span>
        <input className="input" type="password" name="password" autoComplete="current-password" required />
      </label>
      {state.error && <span role="alert" style={{ color: "var(--danger)" }}>{state.error}</span>}
      <div style={{ display: "flex", gap: 10 }}>
        <button type="submit" className="btn btn-primary" disabled={pending} style={{ background: "var(--danger)" }}>{pending ? "Deleting…" : "Delete my account for good"}</button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
