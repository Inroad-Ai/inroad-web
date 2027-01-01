"use client";

import { Claim } from "@/components/composed/workspace/Claim";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { Provenance } from "@/components/ui/Provenance";
import type { ExploreIndustry } from "@/lib/data/explore";

const COLUMNS: DataColumn[] = [
  { key: "name", label: "Sub-industry" },
  { key: "companies", label: "Companies" },
  { key: "rounds", label: "Rounds, 12 mo" },
  { key: "hiring", label: "Hiring posts, 90 d" },
];
const FIT: DataColumn = { key: "fit", label: "Software fit" };

/** A count that was not read shows as "not known yet", never as 0. */
const NotKnown = () => <span className="text-ink-muted">Not known yet</span>;

/** The parts of an industry, with what we counted in each. */
export function SubIndustries({
  industry,
  showFit,
}: {
  industry: ExploreIndustry;
  showFit: boolean;
}) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-sans-semibold text-ink">Sub-industries</h2>
      <DataTable
        columns={showFit ? [...COLUMNS, FIT] : COLUMNS}
        empty={
          <p className="text-sm text-ink-muted">
            The parts of {industry.name} show here once enough of its companies are read.
          </p>
        }
        rows={industry.subAreas.map((a) => ({
          id: a.name,
          cells: {
            name: <span className="font-sans-semibold text-ink">{a.name}</span>,
            companies: a.companies,
            rounds: a.rounds12m ?? <NotKnown />,
            hiring: a.hiring90d ?? <NotKnown />,
            fit: a.fit ? (
              <>
                <span className="flex flex-wrap items-center gap-2">
                  <span>{a.fit.level}</span>
                  <Provenance kind="inferred" />
                </span>
                <span className="block text-xs text-ink-muted">{a.fit.why}</span>
              </>
            ) : (
              <NotKnown />
            ),
          },
        }))}
      />
      {industry.countsCaption.text ? (
        <p className="mt-2 text-xs text-ink-muted">
          <Claim claim={industry.countsCaption} />
        </p>
      ) : null}
    </section>
  );
}
