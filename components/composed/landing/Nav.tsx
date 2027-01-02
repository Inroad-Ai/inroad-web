"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { NAV_LINKS } from "@/lib/landing/landing-copy";

/** Floating pill bar: logo, section links, then sign in and start. */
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
    <header className="lp-nav" data-scrolled={scrolled || open}>
      <div className="lp-nav-bar lp-light text-night">
        <div className="flex items-center gap-2 py-2 pl-3 pr-2">
          <Link href="/" aria-label="Introlee home" className="rounded-sm">
            <Logo />
          </Link>
          <nav aria-label="Page sections" className="mx-auto hidden gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-2 text-sm text-ink-muted hover:bg-ink/5 hover:text-night"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            {signedIn ? (
              <Link href="/overview" className="lp-btn lp-btn-blue">
                Open Introlee
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-full px-3 py-2 text-sm font-sans-medium text-ink-muted hover:text-night sm:block"
                >
                  Sign in
                </Link>
                <Link href="/signup" className="lp-btn lp-btn-blue">
                  Start free
                </Link>
              </>
            )}
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink/5 lg:hidden"
              aria-expanded={open}
              aria-controls="lp-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <Ic n={open ? "x" : "more"} />
            </button>
          </div>
        </div>
        {open ? (
          <nav
            id="lp-menu"
            aria-label="Page sections"
            className="grid border-t border-line p-2 lg:hidden"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-sm font-sans-medium hover:bg-ink/5"
              >
                {link.label}
              </a>
            ))}
            {signedIn ? null : (
              <Link href="/login" className="rounded-md px-3 py-3 text-sm font-sans-medium">
                Sign in
              </Link>
            )}
          </nav>
        ) : null}
      </div>
    </header>
  );
}
