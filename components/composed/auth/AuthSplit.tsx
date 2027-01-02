import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";

import { AuthRoad } from "./AuthRoad";

const PROMISE = "Nothing sends unless you approve it or turn on automatic sending.";

/** The road on a blue panel beside the form. The panel drops on narrow screens. */
export function AuthSplit({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-auth">
      <aside className="hidden bg-accent px-10 py-8 text-on-ink lg:sticky lg:top-0 lg:flex lg:min-h-svh lg:flex-col lg:justify-between lg:gap-8 lg:self-start xl:px-16">
        <Link
          href="/"
          aria-label="Introlee home"
          className="self-start rounded-sm focus-visible:outline-on-ink"
        >
          <Logo tone="inverse" />
        </Link>
        <div className="w-full max-w-xl">
          <p className="text-4xl font-sans-semibold tracking-display">
            Know why
            <br />
            before you write.
          </p>
          <p className="mb-10 mt-4 text-base">
            One clear route from a sentence to a first message.
          </p>
          <AuthRoad />
        </div>
        <p className="text-xs">{PROMISE}</p>
      </aside>
      <div className="flex min-w-0 flex-col px-5 py-7 sm:px-10">
        <header className="lg:hidden">
          <Link href="/" aria-label="Introlee home" className="inline-block rounded-sm">
            <Logo />
          </Link>
        </header>
        <main id="main-content" className="m-auto w-full max-w-md py-10 lg:py-4">
          {children}
        </main>
        <p className="text-xs text-ink-muted lg:hidden">{PROMISE}</p>
      </div>
    </div>
  );
}

/** A single centred column, for screens with one message. */
export function AuthCentered({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center bg-paper px-5 py-7">
      <header className="self-start">
        <Link href="/" aria-label="Introlee home" className="inline-block rounded-sm">
          <Logo />
        </Link>
      </header>
      <main id="main-content" className="my-auto w-full max-w-md text-center">
        {children}
      </main>
    </div>
  );
}
