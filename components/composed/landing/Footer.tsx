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
    <footer className="lp-footer pt-16">
      {children}
      <div className="lp-wrap mt-16 grid grid-cols-2 gap-10 sm:grid-cols-4 lg:grid-cols-6">
        <div className="col-span-2 sm:col-span-4 lg:col-span-2">
          <Link
            href="/"
            aria-label="IntroLee home"
            className="inline-block rounded-md bg-paper px-3 py-2"
          >
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-sm">
            Find the right companies and people, read what matters and send a message worth
            answering.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-sm font-sans-semibold">{column.title}</p>
            <ul className="mt-3 grid gap-1">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("http") ? (
                    <a
                      href={link.href}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="inline-block py-1 text-sm hover:underline"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="inline-block py-1 text-sm hover:underline">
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
      <p className="lp-wrap border-t border-on-ink/20 py-5 text-xs">
        Open source, MIT license. A Dev Weekends Open Source Initiative project.
      </p>
    </footer>
  );
}
