"use client";

import Link from "next/link";
import { useState } from "react";

import { isPersonal, missingText, relevanceLabel, visibleChips } from "@/lib/discover-chips";
import type { DiscoverChip } from "@/lib/api-client/client";
import { Notice } from "@/components/ui/Notice";

import { Ic, Section } from "../kit";

const LINE = "1px solid rgb(var(--color-line))";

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
  const shown = visibleChips(chips, expanded);
  const hidden = chips.length - shown.length;

  return (
    <Section title="Searches picked for you" style={{ marginTop: 36 }}>
      {loading ? (
        <p className="sm muted">Loading your searches...</p>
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
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
              }}
            >
              {shown.map((chip) => (
                <Link
                  key={chip.slug}
                  href={`/research/results?slug=${encodeURIComponent(chip.slug)}`}
                  className="row"
                  data-relevance={chip.relevance}
                  style={{
                    gap: 10,
                    padding: "12px 14px",
                    border: LINE,
                    borderRadius: 12,
                    opacity: isPersonal(chip) ? 1 : 0.8,
                  }}
                >
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="m" style={{ display: "block" }}>
                      {chip.label}
                    </span>
                    <span className="xs faint">
                      {isPersonal(chip) ? `${relevanceLabel(chip.relevance)} · ` : ""}
                      {chip.reason}
                    </span>
                  </span>
                  <span className="faint">
                    <Ic n="chev" size="s" />
                  </span>
                </Link>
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
