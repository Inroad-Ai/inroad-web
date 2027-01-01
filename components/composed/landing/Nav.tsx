"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Logo } from "@/components/ui/Logo";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { NAV_LINKS } from "@/lib/landing/landing-copy";

import { LandingIcon } from "./LandingIcon";

/** The bar across the top: logo, section links, then sign in and start. */
export function Nav({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEscapeKey(open, () => setOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="lp-nav text-night" data-scrolled={scrolled || open}>
      <div className="lp-wrap">
        <div className="lp-nav-bar">
          <Link href="/" aria-label="IntroLee home" className="rounded-sm">
            <Logo />
          </Link>
          <nav aria-label="Page sections" className="mx-auto hidden gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="lp-nav-link">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            {signedIn ? (
              <Link href="/overview" className="lp-btn lp-btn-blue">
                Open IntroLee
              </Link>
            ) : (
              <>
                <Link href="/login" className="lp-nav-link hidden font-sans-medium sm:block">
                  Sign in
                </Link>
                <Link href="/signup" className="lp-btn lp-btn-blue">
                  Start free
                </Link>
              </>
            )}
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-chip hover:bg-ink/5 lg:hidden"
              aria-expanded={open}
              aria-controls="lp-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <LandingIcon n={open ? "x" : "menu"} size="md" />
            </button>
          </div>
        </div>
        {open ? (
          <nav
            id="lp-menu"
            aria-label="Page sections"
            className="grid border-t border-line py-2 lg:hidden"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-chip py-3 text-sm font-sans-medium"
              >
                {link.label}
              </a>
            ))}
            {signedIn ? null : (
              <Link href="/login" className="rounded-chip py-3 text-sm font-sans-medium">
                Sign in
              </Link>
            )}
          </nav>
        ) : null}
      </div>
    </header>
  );
}
