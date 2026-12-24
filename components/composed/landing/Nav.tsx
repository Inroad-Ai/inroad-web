"use client";

import { useEffect, useState } from "react";

import { ThemeControl } from "@/components/composed/ThemeControl";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { NAV_LINKS, SECTION_IDS } from "@/lib/landing/sections";

import { LandingMobileMenu } from "./LandingMobileMenu";

/** Sticky top bar: logo, section links on wide screens, then sign in and start. */
export function Nav() {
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
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-8">
        <a href={`#${SECTION_IDS.top}`} aria-label="Inroad home" className="rounded-sm">
          <Logo />
        </a>
        <nav aria-label="Sections" className="ml-6 hidden gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="rounded-sm px-3 py-1.5 text-sm font-sans-semibold text-ink-muted transition-colors duration-fast hover:bg-ink/5 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:block">
            <ThemeControl compact showLabel />
          </div>
          {signedIn ? (
            <Button href="/overview" size="sm">
              Open Inroad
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
          <LandingMobileMenu />
        </div>
      </div>
    </header>
  );
}
