import Link from "next/link";
import type { ReactNode } from "react";

import { SetupAsk } from "@/components/composed/journeys/founder/SetupAsk";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";

export type SetupStage = "say" | "results";

/** The last stage is shown so the founder sees what comes next; the email is written outside setup. */
const STAGES = ["Say it", "See results", "First message"];

const WIDTHS = { wide: "max-w-5xl", full: "max-w-6xl" } as const;

/** The founder's own setup header and body, as in the design. The other journeys keep
 * OnboardingFrame. On a phone only the current stage is named; the others show their number. */
export function FounderSetupFrame({
  stage = "say",
  width = "wide",
  leaveHref = "/",
  saved = false,
  onBack,
  footer,
  children,
}: {
  stage?: SetupStage;
  width?: keyof typeof WIDTHS;
  leaveHref?: string;
  /** Shows "Saved": only when what is on screen is really kept. */
  saved?: boolean;
  onBack?: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const current = stage === "say" ? 0 : 1;
  return (
    <div className="flex min-h-svh flex-col bg-paper">
      <header className="shrink-0 border-b border-line">
        <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-8">
          <div className="flex items-center gap-2">
            <Link
              href="/overview"
              aria-label="IntroLee"
              className={`rounded-sm ${onBack ? "max-sm:hidden" : ""}`}
            >
              <Logo variant="mark" />
            </Link>
            {onBack ? (
              <Button size="sm" variant="quiet" aria-label="Back" onClick={onBack}>
                <span aria-hidden className="rotate-180">
                  <Ic n="arrow" size="s" />
                </span>
                <span className="max-sm:hidden">Back</span>
              </Button>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <ol aria-label="Setup stages" className="flex items-center sm:gap-1">
              {STAGES.map((label, index) => (
                <li
                  key={label}
                  aria-current={index === current ? "step" : undefined}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-sm px-1 py-1.5 text-sm sm:px-3 ${
                    index === current
                      ? "bg-surface-raised font-sans-semibold text-ink"
                      : "text-ink-muted"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-xs ${
                      index === current
                        ? "bg-accent text-on-ink"
                        : index < current
                          ? "border border-accent text-accent"
                          : "border border-line-strong"
                    }`}
                  >
                    {index < current ? <Ic n="check" size="xs" /> : index + 1}
                  </span>
                  <span
                    className={index === current ? "pr-1 tiny:sr-only" : "sr-only lg:not-sr-only"}
                  >
                    {label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            {saved ? (
              <span
                role="status"
                className="hidden items-center gap-1 text-sm text-ink-muted md:flex"
              >
                <Ic n="check" size="xs" />
                Saved
              </span>
            ) : null}
            <SetupAsk />
            <Link
              href={leaveHref}
              className="inline-flex items-center whitespace-nowrap rounded-sm text-sm font-sans-semibold text-ink-muted hover:text-ink touch:h-11"
            >
              <span className="max-sm:sr-only">Leave setup</span>
              <span aria-hidden className="sm:hidden">
                Leave
              </span>
            </Link>
          </div>
        </div>
      </header>
      <main
        id="main-content"
        className={`mx-auto w-full flex-1 px-4 py-6 sm:px-8 sm:py-12 ${WIDTHS[width]}`}
      >
        {children}
      </main>
      {footer ? (
        <footer className="sticky bottom-0 shrink-0 border-t border-line bg-paper px-4 pb-safe sm:px-8">
          <div
            className={`mx-auto flex min-h-16 items-center justify-between gap-3 ${WIDTHS[width]}`}
          >
            {footer}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
