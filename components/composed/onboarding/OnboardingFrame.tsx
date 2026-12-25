import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";

const TOTAL_STEPS = 4;
/** Founders answer one more step about their product. */
export const FOUNDER_STEPS = 5;

/** Content widths. Narrow suits one column of questions, wide suits a list with a side panel. */
const WIDTHS = { narrow: "max-w-[720px]", wide: "max-w-5xl" } as const;

/** 52px header with progress, scrolling body, sticky 64px footer for the step actions. */
export function OnboardingFrame({
  step,
  total = TOTAL_STEPS,
  optional = false,
  width = "narrow",
  footer,
  children,
}: {
  step: number;
  total?: number;
  optional?: boolean;
  width?: keyof typeof WIDTHS;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const reached = Math.min(step, total);
  return (
    <div className="flex min-h-svh flex-col bg-paper">
      <header className="shrink-0 border-b border-line">
        <div className="flex h-[52px] items-center justify-between px-5 sm:px-8">
          <Link href="/overview" aria-label="Inroad" className="rounded-sm">
            <Logo />
          </Link>
          <p className="font-mono text-xs text-ink-muted">
            {optional ? "Optional" : `Step ${step} of ${total}`}
          </p>
          <Link href="/" className="text-sm font-sans-semibold text-ink-muted hover:text-ink">
            Save and finish later
          </Link>
        </div>
        <div
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={reached}
          className="flex h-0.5 gap-0.5"
        >
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`flex-1 transition-colors duration-base ease-standard ${
                i < reached ? "bg-accent" : "bg-line"
              }`}
            />
          ))}
        </div>
      </header>
      <main
        id="main-content"
        className={`mx-auto w-full flex-1 px-5 py-8 sm:px-8 sm:py-12 ${WIDTHS[width]}`}
      >
        {children}
      </main>
      {footer ? (
        <footer className="sticky bottom-0 shrink-0 border-t border-line bg-paper px-5 sm:px-8">
          <div className={`mx-auto flex h-16 items-center justify-between gap-3 ${WIDTHS[width]}`}>
            {footer}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
