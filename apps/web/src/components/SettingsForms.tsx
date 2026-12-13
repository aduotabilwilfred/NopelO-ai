"use client";

import { useActionState, useEffect, useState } from "react";
import { COUNTRIES, GOALS } from "@/lib/placementMath";
import { deleteAccountAction, saveProfileAction, type SettingsState } from "@/app/(app)/settings/actions";

const initial: SettingsState = {};

export function ProfileForm({ name, email, country, goal }: { name: string; email: string; country: string | null; goal: string | null }) {
  const [state, action, pending] = useActionState(saveProfileAction, initial);
  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
        <label className="field">
          <span className="lbl">Name</span>
          <input className={`input${state.fieldErrors?.name ? " err" : ""}`} name="name" defaultValue={name} autoComplete="name" required maxLength={60} />
          {state.fieldErrors?.name && <span role="alert" className="errtext">{state.fieldErrors.name}</span>}
        </label>
        <label className="field">
          <span className="lbl">Email</span>
          <input className="input" value={email} readOnly aria-describedby="email-note" />
          <span id="email-note" className="help">It’s how you sign in, so it can’t be changed here yet.</span>
        </label>
        <label className="field">
          <span className="lbl">Country</span>
          <select className="input" name="country" defaultValue={country ?? ""}>
            <option value="">Prefer not to say</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <label className="field">
        <span className="lbl">Goal</span>
        <select className="input" name="goal" defaultValue={goal ?? ""} style={{ maxWidth: 360 }}>
          <option value="">Not chosen yet</option>
          {GOALS.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
        </select>
        <span className="help">Shapes your daily problem and recommendations.</span>
      </label>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
        {state.ok && <span role="status" style={{ color: "var(--success)" }}>{state.ok}</span>}
        {state.error && <span role="alert" className="errtext">{state.error}</span>}
      </div>
    </form>
  );
}

type Theme = "dark" | "light" | "system";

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
    <div>
      <SettingRow title="Theme" detail="Dark is the default. Light works on every screen.">
        <div className="seg" role="group" aria-label="Theme">
          {(["dark", "light", "system"] as Theme[]).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => pickTheme(t)}>{t === "system" ? "Match system" : t === "dark" ? "Dark" : "Light"}</button>
          ))}
        </div>
      </SettingRow>
      <SettingRow title="Code font size" detail="Editor and code blocks">
        <select className="input" aria-label="Code font size" value={size} onChange={(e) => pickSize(e.target.value)} style={{ width: 120, height: 42 }}>
          {["13", "14", "16"].map((s) => <option key={s} value={s}>{s} px</option>)}
        </select>
      </SettingRow>
      <SettingRow title="Reduce motion" detail="Stops background animations and confetti. Quick feedback stays.">
        <button type="button" className="toggle" role="switch" aria-checked={calm} aria-label="Reduce motion" onClick={() => pickCalm(!calm)} />
      </SettingRow>
    </div>
  );
}

/** One line of a settings card: title and detail on the left, the control on the right. */
export function SettingRow({ title, detail, children, first = false }: { title: string; detail: React.ReactNode; children: React.ReactNode; first?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderTop: first ? undefined : "1px solid var(--line)", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 2 }}>
        <strong style={{ fontSize: 15 }}>{title}</strong>
        <span className="muted" style={{ fontSize: 14 }}>{detail}</span>
      </div>
      {children}
    </div>
  );
}

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteAccountAction, initial);
  const [open, setOpen] = useState(false);
  const trash = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </svg>
  );
  return (
    <div style={{ border: "2.5px solid var(--danger)", borderRadius: 20, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, background: "var(--danger-soft)", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 4 }}>
        <strong style={{ fontSize: 15 }}>Delete account</strong>
        <span style={{ fontSize: 14, lineHeight: "20px" }}>Removes your progress and submissions for good. This can’t be undone.</span>
      </div>
      {!open ? (
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setOpen(true)}>{trash}Delete account</button>
      ) : (
        <form action={action} style={{ display: "flex", flexDirection: "column", gap: 12, flex: "1 1 100%", maxWidth: 380 }}>
          <label className="field">
            <span className="lbl">Type your password to confirm</span>
            <input className="input" type="password" name="password" autoComplete="current-password" required />
          </label>
          {state.error && <span role="alert" className="errtext">{state.error}</span>}
          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-danger btn-sm" disabled={pending}>{trash}{pending ? "Deleting…" : "Delete my account for good"}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
