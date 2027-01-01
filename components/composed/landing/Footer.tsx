import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS, REPO_URL, SOCIAL_LINKS } from "@/lib/landing/landing-copy";

const COLUMNS = [
  { title: "Product", links: NAV_LINKS },
  {
    title: "Account",
    links: [
      { href: "/signup", label: "Start free" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: REPO_URL, label: "GitHub" },
    ],
  },
  { title: "Follow", links: SOCIAL_LINKS },
];

/** `children` sits on top of the blue band, above the link columns. */
export function Footer({ children }: { children?: ReactNode }) {
  return (
    <footer className="lp-footer pt-16 sm:pt-20">
      {children}
      <div className="lp-wrap mt-16 grid grid-cols-2 gap-10 sm:grid-cols-4 lg:grid-cols-6">
        <div className="col-span-2 sm:col-span-4 lg:col-span-2">
          <Link
            href="/"
            aria-label="IntroLee home"
            className="inline-block rounded-chip bg-paper px-3 py-2"
          >
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-sm text-on-ink/80">
            Find the right companies and people, read what matters and send a message worth
            answering.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="lp-eyebrow text-on-ink/60">{column.title}</p>
            <ul className="mt-1 grid">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("http") ? (
                    <a
                      href={link.href}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="lp-foot-link"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="lp-foot-link">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p aria-hidden="true" className="lp-wordmark mt-12">
        IntroLee
      </p>
      <p className="lp-wrap border-t border-on-ink/15 py-5 text-xs text-on-ink/70">
        Open source, MIT license. A Dev Weekends Open Source Initiative project.
      </p>
    </footer>
  );
}
