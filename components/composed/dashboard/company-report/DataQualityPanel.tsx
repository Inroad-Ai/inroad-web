"use client";

import { useId, useState } from "react";

import { cleanFailures, qualityChips } from "@/lib/data-quality";
import { plural } from "@/lib/format";
import type { CompanyDossier, PeopleStatus } from "@/lib/types";

import { Section, Tag } from "@/components/ui/kit";

/** What research did for each category (found, uncertain, not found, not
 * researched, failed), with the reason one tap away, and any step that failed
 * outright. Renders nothing when the dossier has neither. */
export function DataQualityPanel({
  dossier,
  peopleStatus,
}: {
  dossier: CompanyDossier | null;
  /** The People chip follows this, so it agrees with the people list. */
  peopleStatus?: PeopleStatus | null;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const panelId = useId();

  const chips = qualityChips(dossier?.coverage, dossier?.not_collected, peopleStatus);
  const failures = cleanFailures(dossier?.partial_failures);
  if (chips.length === 0 && failures.length === 0) return null;

  const open = chips.find((chip) => chip.key === openKey) ?? null;

  return (
    <Section title="What we checked">
      {chips.length > 0 ? (
        <>
          <ul className="row wrap" style={{ gap: 8, listStyle: "none" }}>
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  className={`pill ${openKey === chip.key ? "on" : ""}`}
                  aria-expanded={openKey === chip.key}
                  aria-controls={panelId}
                  onClick={() => setOpenKey(openKey === chip.key ? null : chip.key)}
                >
                  {chip.label}
                  <Tag tone={chip.tone === "faint" ? "" : chip.tone}>{chip.statusLabel}</Tag>
                </button>
              </li>
            ))}
          </ul>
          <div id={panelId} role="region" aria-label="Why" hidden={open === null}>
            {open ? (
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                <span className="font-sans-semibold text-ink">
                  {open.label}: {open.statusLabel.toLowerCase()}.
                </span>{" "}
                {open.reason ?? "No reason was recorded."}
                {open.items > 0 ? ` ${plural(open.items, "item", "items")} found.` : ""}
              </p>
            ) : null}
          </div>
        </>
      ) : null}
      {failures.length > 0 ? (
        <div className={chips.length > 0 ? "mt-4" : ""}>
          <p className="text-sm font-sans-semibold text-ink">
            {plural(failures.length, "step", "steps")} did not finish
          </p>
          <ul className="mt-1.5 list-disc pl-5 text-sm text-ink-muted">
            {failures.map((failure) => (
              <li key={failure}>{failure}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </Section>
  );
}
