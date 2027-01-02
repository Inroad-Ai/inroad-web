import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";

import { PageViews } from "@/components/composed/PageViews";
import { SkipLink } from "@/components/composed/SkipLink";
import { OPEN_GRAPH, SITE_DESCRIPTION, SITE_URL } from "@/lib/site";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // No title here: it would sit beside the one each dashboard page gets from its shell.
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: OPEN_GRAPH,
  twitter: { card: "summary_large_image", site: "@the_introlee" },
};

// The page runs under a phone's home bar; what is pinned to the bottom pads itself with
// env(safe-area-inset-bottom).
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${plexMono.variable}`}>
      {/* Browser extensions (ColorZilla's cz-shortcut-listen, Grammarly) add
          attributes to body before React hydrates. Covers this element only. */}
      <body className="min-h-screen bg-paper text-ink antialiased" suppressHydrationWarning>
        <SkipLink />
        {children}
        <PageViews />
      </body>
    </html>
  );
}
