import type { Metadata } from "next";
import type { ReactNode } from "react";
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
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&family=STIX+Two+Text:ital@0;1&display=swap"
        />
      </head>
      <body className="min-h-screen bg-bg text-ink">
        {children}
      </body>
    </html>
  );
}
