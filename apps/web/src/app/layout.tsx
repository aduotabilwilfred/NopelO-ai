import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HeaderAuth } from "@/components/HeaderAuth";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "NopelO: learn ML from scratch by building",
  description: "Practice the maths and code behind machine learning, from vectors to Transformers.",
};

// Runs before first paint so a saved light theme does not flash dark.
const themeInit = `try{var t=localStorage.getItem("nopelo-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;500;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-bg text-ink">
        <header className="flex items-center justify-between border-b border-line px-6 py-3">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-ink no-underline">
            Nopel<span className="text-brand">O</span>
          </Link>
          <nav aria-label="Main" className="ml-6 mr-auto">
            <Link href="/learn" className="font-bold text-ink no-underline">
              Learn
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <HeaderAuth />
            <ThemeToggle />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
