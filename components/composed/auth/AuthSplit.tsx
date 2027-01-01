import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";

/** Two halves: the form on paper, a short explanation on the surface. The aside drops on narrow screens. */
export function AuthSplit({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-2">
      <div className="flex min-w-0 flex-col px-5 py-7 sm:px-10 xl:px-16">
        <header>
          <Link href="/" aria-label="IntroLee home" className="inline-block rounded-sm">
            <Logo />
          </Link>
        </header>
        <main id="main-content" className="mx-auto w-full max-w-md py-10 lg:mx-0 lg:my-auto">
          {children}
        </main>
        <p className="mt-auto text-xs text-ink-muted">
          Nothing sends unless you approve it or turn on automatic sending.
        </p>
      </div>
      <aside className="hidden border-l border-line bg-side lg:flex lg:items-center lg:px-16">
        <div className="w-full max-w-lg">{aside}</div>
      </aside>
    </div>
  );
}

/** A single centred column, for screens with one message. */
export function AuthCentered({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center bg-paper px-5 py-7">
      <header className="self-start">
        <Link href="/" aria-label="IntroLee home" className="inline-block rounded-sm">
          <Logo />
        </Link>
      </header>
      <main id="main-content" className="my-auto w-full max-w-md text-center">
        {children}
      </main>
    </div>
  );
}
