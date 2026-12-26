"use client";

import type { ReactNode } from "react";

import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { hiringLabel } from "@/lib/workspace/jobseeker-state";
import type { Company, HiringLevel, Role } from "@/lib/workspace/types";

const TONE: Record<HiringLevel, BadgeTone> = {
  verified: "success",
  post: "teal",
  signal: "amber",
  growth: "neutral",
  unknown: "neutral",
};

/** The hiring tag. Wording comes only from hiringLabel. */
export function HiringTag({ company, roles }: { company: Company; roles?: Role[] }) {
  return (
    <Badge tone={TONE[company.hiring.level]} dot>
      {hiringLabel(company, roles)}
    </Badge>
  );
}

/** A fit score out of 100. A missing score is labelled, never zero. */
export function Fit({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) {
    return <span className="text-xs text-ink-faint">Not scored</span>;
  }
  return (
    <span className="font-sans-semibold text-ink" aria-label={`Fit ${value} out of 100`}>
      {value}
      <span className="font-sans text-ink-muted" aria-hidden>
        {" "}
        of 100
      </span>
    </span>
  );
}

export function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-sans-semibold transition-colors duration-fast ${
        active
          ? "border-accent bg-accent text-on-ink"
          : "border-line-strong bg-surface text-ink-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function Block({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <h2 className="font-display text-lg text-ink">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
