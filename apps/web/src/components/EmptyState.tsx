import type { ReactNode } from "react";

const ICONS = {
  history: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",
  chat: "M4 5h16v11H9l-5 4z",
  list: "M4 6h16M4 12h16M4 18h10",
  route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7",
} as const;

/** The canvas empty state: a coloured icon tile, a title, one line of help and an action. */
export function EmptyState({ icon, tone, title, children, action }: { icon: keyof typeof ICONS; tone: "sky" | "sun" | "pink" | "mint"; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="card" style={{ padding: "32px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 12, alignItems: "center", margin: 0 }}>
      <span className={`tile f-${tone}`} style={{ width: 64, height: 64, borderRadius: 18 }}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[icon]} /></svg>
      </span>
      <strong style={{ fontSize: 20, lineHeight: "26px" }}>{title}</strong>
      <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "22px", maxWidth: 420 }}>{children}</p>
      {action}
    </div>
  );
}
