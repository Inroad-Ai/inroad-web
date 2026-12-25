import Link from "next/link";
import type { ReactNode } from "react";

import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";

const TOTAL_STEPS = 4;
/** Founders answer one more step about their product. */
export const FOUNDER_STEPS = 5;

export type SetupStage = "say" | "results";

const STAGES: { id: SetupStage; label: string }[] = [
  { id: "say", label: "Say it" },
  { id: "results", label: "See results" },
];

/** Content widths. Narrow suits one column of questions, wide suits a list with a side panel. */
const WIDTHS = { narrow: "max-w-[720px]", wide: "max-w-5xl" } as const;

/** 64px header with the stages, scrolling body, sticky 64px footer for the step actions. */
export function OnboardingFrame({
  step,
  total = TOTAL_STEPS,
  optional = false,
  stage = "say",
  width = "narrow",
  footer,
  children,
}: {
  step: number;
  total?: number;
  optional?: boolean;
  stage?: SetupStage;
  width?: keyof typeof WIDTHS;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const reached = Math.min(step, total);
  const current = STAGES.findIndex((entry) => entry.id === stage);
  return (
    <div className="flex min-h-svh flex-col bg-paper">
      <header className="shrink-0 border-b border-line">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/overview" aria-label="InRoad" className="rounded-sm">
            <Logo variant="mark" />
          </Link>
          <div className="flex items-center gap-2">
            <ol aria-label="Setup stages" className="flex items-center gap-1">
              {STAGES.map((entry, index) => (
                <li
                  key={entry.id}
                  aria-current={index === current ? "step" : undefined}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-2 py-1 text-sm sm:px-3 ${
                    index === current
                      ? "bg-surface-raised font-sans-semibold text-ink"
                      : "text-ink-muted"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-xs ${
                      index <= current ? "bg-accent text-on-ink" : "border border-line-strong"
                    }`}
                  >
                    {index < current ? <Ic n="check" size="xs" /> : index + 1}
                  </span>
                  {entry.label}
                </li>
              ))}
            </ol>
            {optional ? <span className="text-xs text-ink-muted">Optional</span> : null}
          </div>
          <Link href="/" className="text-sm font-sans-semibold text-ink-muted hover:text-ink">
            Leave setup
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
