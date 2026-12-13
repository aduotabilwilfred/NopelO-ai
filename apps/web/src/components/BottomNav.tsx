"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard", label: "Home", match: ["/dashboard"], d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/learn", label: "Roadmap", match: ["/learn"], d: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" },
  { href: "/problems", label: "Problems", match: ["/problems", "/lists", "/discuss"], d: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { href: "/settings", label: "Me", match: ["/settings"], d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
] as const;

/** The phone tab bar from the canvas. Hidden on wider screens (see .bottom-nav in globals.css). */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map((t) => {
        const on = t.match.some((m) => path === m || path.startsWith(`${m}/`));
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}>
            <span className="bn-pill">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={t.d} /></svg>
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
