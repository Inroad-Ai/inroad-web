"use client";

import { useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderRun } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";
import type { FounderIntent } from "@/lib/founder/product";

import { OutLink } from "./OutLink";
import { SearchGate } from "./SearchGate";

// Shown until their backend exists; each one moves onto the page when it does.
const HELD = [
  { name: "Add a competitor", line: "Name one the search missed." },
  { name: "Price, features and hiring", line: "Read from each competitor's pages, with sources." },
  { name: "Change alerts", line: "Before and after, when a competitor changes its site." },
  { name: "Where you differ", line: "What you do better, and what you lack." },
];

const FIRST = 4;

interface Column {
  key: string;
  name: string;
  positioning: string;
  website: string | null;
  source: "told" | "public" | "inferred";
}

function columnsFor(run: FounderRun, product: FounderIntent, showAll: boolean): Column[] {
  const competitors = run.competitors ?? [];
  const shown = showAll ? competitors : competitors.slice(0, FIRST);
  return [
    {
      key: "you",
      name: `${product.product?.name ?? run.product.name} (you)`,
      positioning: product.product?.one_liner ?? "",
      website: product.product?.website ?? null,
      source: "told",
    },
    ...shown.map((competitor) => ({
      key: competitor.website,
      name: competitor.name,
      positioning: competitor.about,
      website: competitor.website,
      source: "public" as const,
    })),
    {
      key: "status-quo",
      name: "Doing it by hand",
      positioning: "What customers use today when they buy nothing.",
      website: null,
      source: "inferred",
    },
  ];
}

function Competitors({ run, product }: { run: FounderRun; product: FounderIntent }) {
  const [showAll, setShowAll] = useState(false);
  const competitors = run.competitors ?? [];
  const columns = columnsFor(run, product, showAll);
  const readOn = listDate(run.finished_at ?? run.created_at);

  return (
    <div>
      <PageTitle
        title="Competitors"
        sub={`${competitors.length} found on the web for ${run.product.name}${readOn ? `, ${readOn}` : ""}.`}
      />
      <p className="-mt-2 mb-5 text-sm">
        <TextLink href="/companies">Customers</TextLink>
      </p>
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {competitors.length === 0 ? (
            <div className="mb-4">
              <EmptyBlock title="No competitors found">
                Check that your product&apos;s category uses the words a buyer would search for.
              </EmptyBlock>
            </div>
          ) : null}
          <div className="overflow-x-auto rounded-md border border-line">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-2xs uppercase tracking-wide text-ink-muted">
                  <th className="px-4 py-2 font-sans-medium">
                    <span className="sr-only">Row</span>
                  </th>
                  {columns.map((column) => (
                    <th key={column.key} className="min-w-44 px-4 py-2 font-sans-medium">
                      {column.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <th className="px-4 py-3 align-top font-sans-semibold text-ink">Positioning</th>
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 align-top text-ink">
                      {column.positioning || <span className="text-ink-muted">Not found</span>}
                      <div className="mt-2">
                        <Provenance kind={column.source} />
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="px-4 py-3 align-top font-sans-semibold text-ink">Website</th>
                  {columns.map((column) => (
                    <td key={column.key} className="break-all px-4 py-3 align-top">
                      {column.website ? (
                        <OutLink href={column.website}>
                          {column.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                        </OutLink>
                      ) : (
                        <span className="text-ink-muted">None</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {competitors.length > FIRST ? (
            <Button
              className="mt-3"
              size="sm"
              variant="quiet"
              onClick={() => setShowAll((current) => !current)}
            >
              {showAll ? "Show fewer" : `Show all ${competitors.length}`}
            </Button>
          ) : null}
        </div>
        <aside className="h-fit max-w-2xl 2xl:max-w-none">
          <ComingSoon items={HELD} />
        </aside>
      </div>
    </div>
  );
}

export function LiveCompetitorsPage() {
  return (
    <SearchGate title="Competitors">
      {({ run, product }) => <Competitors key={run.run_id} run={run} product={product} />}
    </SearchGate>
  );
}
