import type { Metadata } from "next";
import { IBM_Plex_Mono, Newsreader, Schibsted_Grotesk } from "next/font/google";

import { ThemeSync } from "@/components/composed/ThemeSync";
import { MockPanel } from "@/components/composed/mock/MockPanel";
import { THEME_INIT_SCRIPT } from "@/lib/theme/theme-init-script";

import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-newsreader",
  display: "swap",
});

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-schibsted",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Inroad",
  description:
    "Type a company domain, get its homepage, recent news and hiring signal in one pass.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the init script sets data-theme before React hydrates.
    <html
      lang="en"
      className={`${newsreader.variable} ${schibsted.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      {/* Browser extensions (ColorZilla's cz-shortcut-listen, Grammarly) add
          attributes to body before React hydrates. Covers this element only. */}
      <body className="min-h-screen bg-paper text-ink antialiased" suppressHydrationWarning>
        <ThemeSync />
        {children}
        <MockPanel />
      </body>
    </html>
  );
}
