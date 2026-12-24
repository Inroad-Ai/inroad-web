"use client";

import { ErrorPanel } from "@/components/composed/ErrorPanel";

import "./globals.css";

/** Used only when the root layout itself fails; it has to bring its own html and body. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper text-ink antialiased">
        <ErrorPanel digest={error.digest} />
      </body>
    </html>
  );
}
