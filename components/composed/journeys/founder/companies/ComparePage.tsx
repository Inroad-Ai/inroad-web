"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { comparedLeads, compareRows, startHere, startReason } from "@/lib/founder/companies";
import { companyKey, domainOf, typeNamer } from "@/lib/founder/customers";
import { leadsFrom } from "@/lib/founder/leads";
import { liveCustomerHref } from "@/lib/founder/live";

import { SearchGate, type FinishedSearch } from "../live/SearchGate";
import { WriteMessage } from "../live/WriteMessage";
import { SoonTag } from "../SoonTag";

const CELL = "border-t border-line px-4 py-3 text-left align-top text-sm";

function Compare({ target, run, product, moving, listRunId }: FinishedSearch) {
  const router = useRouter();
  const asked = useSearchParams().getAll("company");
  const contacts = useFounderContacts(target.goalId);
  const leads = comparedLeads(
    leadsFrom(
      run.customers ?? [],
      contacts.status === "ready" ? contacts.data : [],
      target.productId,
    ),
    asked,
  );
  const header = (
    <PageHeader
      title="Side by side"
      info="The same questions for each one, so you can choose."
      actions={
        <>
          <Button size="sm" variant="ghost" onClick={() => router.back()}>
            Back
          </Button>
          <Button size="sm" variant="quiet" href="/companies">
            Compare other companies
          </Button>
        </>
      }
    />
  );
  if (leads.length < 2) {
    return (
      <>
        {header}
        <EmptyBlock
          title="Pick two companies to compare"
          action={
            <Button size="sm" variant="quiet" href="/companies">
              Open Companies
            </Button>
          }
        >
          Tick them in your list, then press Side by side.
        </EmptyBlock>
      </>
    );
  }
  const winner = startHere(leads);
  const first = leads[winner].customer;
  const typeName = typeNamer(product.customer_types);
  const tint = (place: number) => (place === winner ? "bg-accent-subtle/60" : "");

  return (
    <div>
      {header}
      <h2 className="text-2xl font-sans-semibold text-ink">Who should you write to first?</h2>
      <p className="mb-4 mt-1 text-sm text-ink-muted">
        {leads.length === 2 ? "Two" : "Three"} companies, the same questions for each.
      </p>
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[40rem] table-fixed">
          <thead>
            <tr>
              <td className="w-40" />
              {leads.map((lead, place) => (
                <th
                  key={companyKey(lead.customer)}
                  scope="col"
                  className={`px-4 py-4 text-left align-top ${tint(place)}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <CompanyLogo logoUrl={null} seed={domainOf(lead.customer)} />
                    {place === winner ? <Badge tone="teal">Start here</Badge> : null}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 mt-2 max-w-full"
                    href={liveCustomerHref(run, lead.customer, moving)}
                  >
                    <span className="truncate text-ink">{lead.customer.name}</span>
                  </Button>
                  <span className="block text-xs font-sans-regular text-ink-muted">
                    {typeName(lead.customer.customer_type)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareRows(leads, run).map((row) => (
              <tr key={row.question}>
                <th scope="row" className={`${CELL} font-sans-medium text-ink-muted`}>
                  {row.question}
                </th>
                {row.answers.map((answer, place) => (
                  <td
                    key={place}
                    className={`${CELL} break-words text-ink ${tint(place)} ${row.best.includes(place) ? "font-sans-semibold" : ""}`}
                  >
                    {row.best.includes(place) ? (
                      <span className="mr-1 text-success">
                        <Ic n="check" size="s" />
                        <span className="sr-only">Best answer:</span>
                      </span>
                    ) : null}
                    {answer}
                  </td>
                ))}
              </tr>
            ))}
            {["Can they pay?", "How long will it take?"].map((question) => (
              <tr key={question}>
                <th scope="row" className={`${CELL} font-sans-medium text-ink-muted`}>
                  {question}
                </th>
                <td colSpan={leads.length} className={CELL}>
                  <SoonTag />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-4 flex flex-wrap items-center gap-3 rounded-card border border-accent-line bg-gradient-to-b from-surface to-accent-subtle p-4">
        <CompanyLogo logoUrl={null} seed={domainOf(first)} />
        <div className="min-w-0 flex-1">
          <p className="font-sans-semibold text-ink">{first.name}</p>
          <p className="text-sm text-ink-muted">{startReason(leads[winner])}</p>
        </div>
        <WriteMessage target={target} runId={listRunId} customer={first} />
      </section>
    </div>
  );
}

export function ComparePage() {
  return (
    <SearchGate title="Side by side" whileRunning>
      {(search) => <Compare {...search} />}
    </SearchGate>
  );
}
