"use client";

import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Logo } from "@/components/ui/Logo";

/**
 * A whole-page crash screen with its own logo and two exits. It reads nothing from the
 * app (no providers, no data), because it renders when the app itself has failed. Both
 * exits are full page loads, not client navigations: the router may be what broke, and a
 * reload also clears a stale script left behind by a deploy.
 */
export function ErrorPanel({ digest }: { digest?: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center bg-paper px-5 py-7">
      <header className="self-start">
        <Logo />
      </header>
      <main id="main-content" className="my-auto w-full max-w-md text-center">
        <Eyebrow>Something went wrong</Eyebrow>
        <h1 className="mt-3 text-balance font-display text-title font-sans-semibold tracking-display text-ink">
          This page hit an error
        </h1>
        <p className="mt-4 text-base text-ink-muted">
          It could not finish loading. Reload to try again, or go back to the home page.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <Button variant="quiet" size="lg" onClick={() => window.location.assign("/")}>
            Go to Home
          </Button>
        </div>
        {digest ? <p className="mt-8 text-xs text-ink-muted">Reference: {digest}</p> : null}
      </main>
    </div>
  );
}
