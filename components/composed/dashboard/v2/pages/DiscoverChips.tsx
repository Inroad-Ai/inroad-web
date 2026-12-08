"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { isPersonal, missingText, relevanceLabel, visibleChips } from "@/lib/discover-chips";
import type { DiscoverChip } from "@/lib/api-client/client";
import { readChipCounts } from "@/lib/discover-results";
import { Notice } from "@/components/ui/Notice";

import { Ic, Section } from "../kit";

const LINE = "1px solid rgb(var(--color-line))";

// Clamp text to a few lines with an ellipsis instead of cutting mid-word.
const CLAMP = {
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  overflowWrap: "anywhere",
} as const;

const DOT: Record<DiscoverChip["relevance"], string> = {
  best: "rgb(34 197 94)",
  good: "rgb(59 130 246)",
  explore: "rgb(148 163 184)",
};

/** Search chips built from the user's profile: the best 8, then "Show more". */
export function DiscoverChips({
  chips,
  complete,
  missingFields,
  loading,
  error,
}: {
  chips: DiscoverChip[];
  complete: boolean;
  missingFields: string[];
  loading: boolean;
  error: string | null;
}) {
  const [expanded, setExpanded] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => setCounts(readChipCounts()), []);
  const shown = visibleChips(chips, expanded);
  const hidden = chips.length - shown.length;

  return (
    <Section title="Searches picked for you" style={{ marginTop: 36 }}>
      {loading ? (
        <div
          aria-busy="true"
          style={{
            display: "grid",
            gap: 10,
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          }}
        >
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="animate-pulse"
              style={{ height: 64, border: LINE, borderRadius: 12, opacity: 0.5 }}
            />
          ))}
        </div>
      ) : error ? (
        <Notice boxed>{error}</Notice>
      ) : (
        <>
          {!complete ? (
            <div className="note" style={{ marginBottom: 14 }} data-testid="complete-profile">
              <span style={{ flex: 1 }}>
                <b>Complete your profile</b> to get searches made for you
                {missingFields.length > 0 ? `. Add your ${missingText(missingFields)}` : ""}.
              </span>
              <Link href="/profile" className="btn sm">
                Open profile
              </Link>
            </div>
          ) : null}
          {chips.length === 0 ? (
            <p className="sm muted">No searches yet.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gap: 10,
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              }}
            >
              {shown.map((chip) => (
                <div key={chip.slug} className="row" style={{ gap: 6 }}>
                  <Link
                    href={`/research/results?slug=${encodeURIComponent(chip.slug)}`}
                    className="row"
                    data-relevance={chip.relevance}
                    title={`${chip.label}. ${chip.reason}`}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      gap: 10,
                      padding: "12px 14px",
                      border: LINE,
                      borderRadius: 12,
                      opacity: isPersonal(chip) ? 1 : 0.8,
                    }}
                  >
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span className="m" style={{ ...CLAMP, WebkitLineClamp: 2 }}>
                        {chip.label}
                      </span>
                      <span className="xs faint" style={{ ...CLAMP, WebkitLineClamp: 1 }}>
                        {isPersonal(chip) ? (
                          <span
                            aria-hidden
                            style={{
                              display: "inline-block",
                              width: 7,
                              height: 7,
                              borderRadius: "50%",
                              marginRight: 6,
                              background: DOT[chip.relevance],
                            }}
                          />
                        ) : null}
                        {isPersonal(chip) ? `${relevanceLabel(chip.relevance)} · ` : ""}
                        {chip.reason}
                      </span>
                      {counts[chip.slug] !== undefined ? (
                        <span className="xs muted">
                          {counts[chip.slug]} {counts[chip.slug] === 1 ? "company" : "companies"}{" "}
                          found
                        </span>
                      ) : null}
                    </span>
                    <span className="faint">
                      <Ic n="chev" size="s" />
                    </span>
                  </Link>
                  {counts[chip.slug] !== undefined ? (
                    <Link
                      href={`/research/results?slug=${encodeURIComponent(chip.slug)}&refresh=1`}
                      aria-label={`Search again: ${chip.label}`}
                      title="Search again"
                      className="faint"
                    >
                      <Ic n="refresh" size="s" />
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          )}
          {hidden > 0 || expanded ? (
            <button
              type="button"
              className="btn sm"
              style={{ marginTop: 14 }}
              onClick={() => setExpanded((open) => !open)}
            >
              {expanded ? "Show fewer" : `Show ${hidden} more`}
            </button>
          ) : null}
        </>
      )}
    </Section>
  );
}
