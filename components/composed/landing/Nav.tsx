"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { Tabs } from "@/components/ui/Tabs";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import type { LandingPipeline } from "@/lib/landing/landing-copy";

const TABS = JOURNEY_ORDER.map((id) => ({ id, label: JOURNEYS[id].name }));

/** Sticky top bar: logo, the four pipelines, then sign in and start. */
export function Nav({
  pipeline,
  onPipelineChange,
}: {
  pipeline: LandingPipeline;
  onPipelineChange: (next: LandingPipeline) => void;
}) {
  const [signedIn, setSignedIn] = useState(false);

  // A native token is what middleware.ts admits to the app, so ask the same question here.
  useEffect(() => {
    let cancelled = false;
    ensureValidAccessToken()
      .then((token) => {
        if (!cancelled) setSignedIn(token !== null);
      })
      .catch(() => {
        // The bar falls back to "Start free"; the route guards own session state.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2 sm:px-8">
        <Link href="/" aria-label="InRoad home" className="rounded-sm">
          <Logo />
        </Link>
        <nav
          aria-label="Pipelines"
          className="order-last w-full overflow-x-auto md:order-none md:mx-auto md:w-auto"
        >
          <Tabs
            items={TABS}
            activeId={pipeline}
            onChange={(id) => onPipelineChange(id as LandingPipeline)}
          />
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {signedIn ? (
            <Button href="/overview" size="sm">
              Open InRoad
            </Button>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button href="/signup" size="sm">
                Start free
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
