"use client";

import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";

import { Logo } from "@/components/ui/Logo";
import { TOTAL_STEPS } from "@/lib/onboarding/steps";

/** Content widths. Narrow suits one column of questions, wide suits a form with a side panel. */
const WIDTHS = { narrow: "max-w-[720px]", wide: "max-w-6xl" } as const;

/** Header with the progress bar, the step's title, the form beside its panel, and a sticky
 * footer. Below lg the panel folds into a bar above the footer that opens it. */
export function OnboardingFrame({
  step,
  optional = false,
  width = "narrow",
  title,
  subtitle,
  panel,
  panelSide = "right",
  peek,
  footer,
  children,
}: {
  step: number;
  optional?: boolean;
  width?: keyof typeof WIDTHS;
  title?: string;
  subtitle?: string;
  /** Shown beside the form from lg up, and opened from the phone bar below that. */
  panel?: ReactNode;
  panelSide?: "left" | "right";
  /** The phone bar's label and one line. */
  peek?: { label: string; line: string };
  footer?: ReactNode;
  children: ReactNode;
}) {
  const reached = Math.min(step, TOTAL_STEPS);
  const panelId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const columns = panel
    ? panelSide === "left"
      ? "lg:grid-cols-setup-flip"
      : "lg:grid-cols-setup"
    : "";

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "nearest" }));
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-paper">
      <header className="shrink-0 border-b border-line">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/overview" aria-label="Introlee" className="rounded-sm">
            <Logo variant="mark" />
          </Link>
          <div className="flex items-center gap-4">
            {optional ? <span className="text-xs text-ink-muted">Optional</span> : null}
            <Link href="/" className="text-sm font-sans-semibold text-ink-muted hover:text-ink">
              Leave setup
            </Link>
          </div>
        </div>
        <div
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={reached}
          aria-valuetext={`Step ${reached} of ${TOTAL_STEPS}`}
          className="flex h-0.5 gap-0.5"
        >
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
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
        className={`mx-auto w-full flex-1 px-4 py-6 motion-safe:animate-fade-in sm:px-8 sm:py-10 ${WIDTHS[width]}`}
      >
        {title ? (
          <div className="mb-6 sm:mb-8">
            <h1 className="text-balance text-2xl font-sans-bold tracking-tight text-ink sm:text-3xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 text-pretty text-sm text-ink-muted sm:text-base">{subtitle}</p>
            ) : null}
          </div>
        ) : null}
        {panel ? (
          <div className={`grid grid-cols-1 items-start gap-6 lg:gap-10 ${columns}`}>
            <div className="min-w-0">{children}</div>
            <aside
              id={panelId}
              ref={panelRef}
              className={`min-w-0 rounded-card bg-surface-raised p-4 sm:p-5 lg:sticky lg:top-6 lg:block ${
                panelSide === "left" ? "lg:order-first" : ""
              } ${open ? "block animate-fade-in" : "hidden"}`}
            >
              {panel}
            </aside>
          </div>
        ) : (
          children
        )}
      </main>
      {footer ? (
        <footer className="sticky bottom-0 shrink-0 border-t border-line bg-paper">
          {panel && peek ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={toggle}
              className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-line bg-accent-subtle px-4 py-2 text-left sm:px-8 lg:hidden"
            >
              <span className="min-w-0">
                <span className="block text-2xs font-sans-semibold text-accent-hover">
                  {peek.label}
                </span>
                <span className="block truncate text-sm text-ink">{peek.line}</span>
              </span>
              <span className="shrink-0 text-xs font-sans-semibold text-accent-hover">
                {open ? "Hide" : "Show"}
              </span>
            </button>
          ) : null}
          <div
            className={`mx-auto flex min-h-16 items-center justify-between gap-3 px-4 py-2.5 sm:px-8 ${WIDTHS[width]}`}
          >
            {footer}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
