import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";

/** 52px header, scrolling body, sticky 64px footer for the step actions. */
export function OnboardingFrame({
  step,
  optional = false,
  footer,
  children,
}: {
  step: number;
  optional?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-paper">
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-line px-5 sm:px-8">
        <Link href="/overview" aria-label="Inroad" className="rounded-sm">
          <Logo />
        </Link>
        <p className="font-mono text-xs text-ink-muted">
          {optional ? "Optional" : `Step ${step} of 4`}
        </p>
        <Link href="/" className="text-sm font-sans-semibold text-ink-muted hover:text-ink">
          Save and finish later
        </Link>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8 sm:py-12">{children}</main>
      {footer ? (
        <footer className="sticky bottom-0 flex h-16 shrink-0 items-center justify-between gap-3 border-t border-line bg-paper px-5 sm:px-8">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
