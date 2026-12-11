"use client";

import Link from "next/link";
import { useState } from "react";

import { companyDisplayName } from "@/lib/company-brief";
import { formatRelativeDays } from "@/lib/format";
import type { MatchRun } from "../research/useMatchScans";
import { CompanyLogo } from "@/components/ui/CompanyLogo";

import { MatchScanRow } from "../research/MatchScanRow";
import { Section } from "@/components/ui/kit";

type Recent = NonNullable<
  ReturnType<typeof import("../research/useRecentCompanies").useRecentCompanies>
>;

const LINE = "1px solid rgb(var(--color-line))";

/** Last few researched companies as compact chips, so they are visible without scrolling. */
export function RecentChips({ recent }: { recent: Recent | null }) {
  if (!recent || recent.length === 0) return null;
  return (
    <div style={{ marginTop: 22 }}>
      <div className="sm faint" style={{ marginBottom: 8 }}>
        Pick up where you left off
      </div>
      <div className="row wrap" style={{ gap: 10 }}>
        {recent.slice(0, 4).map((company) => (
          <Link
            key={company.id}
            href={`/companies/${company.id}`}
            className="row"
            style={{ gap: 10, padding: "8px 12px", border: LINE, borderRadius: 12 }}
          >
            <CompanyLogo logoUrl={company.logo_url} seed={company.domain} size="sm" />
            <span>
              <span className="m" style={{ display: "block" }}>
                {companyDisplayName(company)}
              </span>
              <span className="xs faint">{formatRelativeDays(company.updated_at)}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Scan history, collapsed to the latest few so repeats do not push the page down. */
export function ScanHistory({
  runs,
  onRetry,
}: {
  runs: MatchRun[];
  onRetry: (id: string) => void;
}) {
  const [all, setAll] = useState(false);
  if (runs.length === 0) return null;
  const shown = all ? runs : runs.slice(0, 2);
  return (
    <Section title="Your scans" style={{ marginTop: 36 }}>
      <ul style={{ listStyle: "none" }} className="divide-y divide-line">
        {shown.map((scan) => (
          <MatchScanRow key={scan.id} run={scan} onRetry={onRetry} />
        ))}
      </ul>
      {runs.length > 2 ? (
        <button type="button" className="btn sm" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${runs.length} scans`}
        </button>
      ) : null}
    </Section>
  );
}
