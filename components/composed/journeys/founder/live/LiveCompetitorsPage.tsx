"use client";

import Link from "next/link";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderRun } from "@/lib/api-client/client";
import { customersOf } from "@/lib/founder/competitors";
import { customerHref, listDate } from "@/lib/founder/customers";

import { OutLink } from "./OutLink";
import { SearchGate } from "./SearchGate";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** One row per competitor: who they are and which of your customers their own pages list. */
export function CompetitorsList({ run }: { run: FounderRun }) {
  const competitors = run.competitors ?? [];
  const customers = run.customers ?? [];
  const readOn = listDate(run.finished_at ?? run.created_at);

  return (
    <div>
      <PageTitle
        title="Competitors"
        sub={`${competitors.length} found on the web for ${run.product.name}${readOn ? `, ${readOn}` : ""}.`}
      />
      <p className="-mt-2 mb-5 text-sm">
        <TextLink href="/research">Back to Discover</TextLink>
      </p>
      {competitors.length === 0 ? (
        <EmptyBlock title="No competitors found">
          Check that your product&apos;s category uses the words a buyer would search for.
        </EmptyBlock>
      ) : (
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="text-2xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="w-1/4 px-3 py-2 font-sans-medium">Competitor</th>
                <th className="w-5/12 px-3 py-2 font-sans-medium">What they do</th>
                <th className="w-1/3 px-3 py-2 font-sans-medium">Their customers we found</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {competitors.map((competitor) => {
                const theirs = customersOf(competitor, customers);
                return (
                  <tr key={competitor.website}>
                    <td className="px-3 py-3 align-top">
                      <p className="break-words font-sans-semibold text-ink">{competitor.name}</p>
                      <p className="mt-0.5 break-all text-xs text-ink-muted">
                        <OutLink href={competitor.website}>{bare(competitor.website)}</OutLink>
                      </p>
                    </td>
                    <td className="px-3 py-3 align-top text-ink-muted">
                      {competitor.about || "Not found"}
                    </td>
                    <td className="px-3 py-3 align-top">
                      {theirs.length > 0 ? (
                        <>
                          <p className="text-ink">{theirs.length}</p>
                          <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                            {theirs.map((customer) => (
                              <li key={customer.rank}>
                                <Link
                                  href={customerHref(run.run_id, customer.rank)}
                                  className="underline underline-offset-4"
                                >
                                  {customer.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <span className="text-ink-muted">No customers found on their pages.</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function LiveCompetitorsPage() {
  return (
    <SearchGate title="Competitors">
      {({ run }) => <CompetitorsList key={run.run_id} run={run} />}
    </SearchGate>
  );
}
