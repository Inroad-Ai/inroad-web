"use client";

import Link from "next/link";

import { Provenance } from "@/components/ui/Provenance";
import type { Sourced } from "@/lib/workspace/types";
import { ago } from "@/lib/workspace/dates";

/** A claim with its source mark and, when known, when it was read. */
export function Claim({ claim }: { claim: Sourced }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <span>{claim.text}</span>
      <Provenance kind={claim.source} />
      {claim.confidence ? (
        <span className="text-2xs text-ink-muted">{claim.confidence} confidence</span>
      ) : null}
      {claim.readDaysAgo !== undefined ? (
        <span className="text-2xs text-ink-faint">Read {ago(claim.readDaysAgo)}</span>
      ) : null}
    </span>
  );
}

/** A small text link used for row actions across screens. */
export function RowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm font-sans-semibold text-ink underline underline-offset-4">
      {children}
    </Link>
  );
}
