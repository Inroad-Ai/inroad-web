import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { foundDay } from "@/lib/founder/companies";
import { companyKey, domainOf, KIND_LABEL } from "@/lib/founder/customers";
import type { CompanyLead } from "@/lib/founder/companies";
import { ratingOf } from "@/lib/founder/fit";
import { isChecking } from "@/lib/founder/live";

import { CheckMarks } from "../fit/CheckMarks";
import { FitBadge } from "../fit/FitBadge";
import { Checking, CheckingFound } from "./CheckingRow";
import { LeadStatus } from "./LeadStatus";

const HEADINGS = ["Company", "Why now", "Fit", "Your checks", "Write to", "Where it is"];
const HEAD = "h-11 whitespace-nowrap px-3 text-left font-sans-medium text-ink-muted";
const CELL = "px-3 py-2 align-middle max-md:block max-md:px-0 max-md:py-1";

/** A row per company: why now, who to write to and where it is. The rest opens in the side
 * panel. On a phone each row is a card. */
export function CustomersTable({
  hrefOf,
  leads,
  fresh = new Set(),
  picked,
  onPick,
  onOpen,
}: {
  /** The company's page. */
  hrefOf: (lead: CompanyLead) => string;
  leads: CompanyLead[];
  /** Numbers of the companies the newest search found first. */
  fresh?: ReadonlySet<number>;
  /** Keys of the ticked companies. */
  picked: string[];
  onPick: (picked: string[]) => void;
  onOpen: (lead: CompanyLead) => void;
}) {
  // Ones still being checked cannot be picked: there is nothing to compare or write yet.
  const keys = leads
    .filter((lead) => !isChecking(lead.customer))
    .map((lead) => companyKey(lead.customer));
  const allPicked = keys.length > 0 && keys.every((key) => picked.includes(key));
  const toggle = (key: string) =>
    onPick(picked.includes(key) ? picked.filter((each) => each !== key) : [...picked, key]);

  return (
    <div className="md:overflow-x-auto md:rounded-card md:border md:border-line md:bg-surface">
      <table className="w-full text-sm max-md:block">
        <thead className="bg-side max-md:hidden">
          <tr>
            <th scope="col" className="w-10 px-3">
              <Checkbox
                aria-label="Pick all"
                checked={allPicked}
                onChange={() => onPick(allPicked ? [] : keys)}
              />
            </th>
            {HEADINGS.map((heading) => (
              <th key={heading} scope="col" className={HEAD}>
                {heading}
              </th>
            ))}
            <th scope="col" className={`${HEAD} max-lg:hidden`}>
              Newest
            </th>
          </tr>
        </thead>
        <tbody className="max-md:grid max-md:gap-3">
          {leads.map((lead) => {
            const { customer } = lead;
            const { person } = customer.contact;
            // By company, not number: while a search runs the numbers move and rows must not
            // remount.
            const key = companyKey(customer);
            const checking = isChecking(customer);
            const rating = ratingOf(customer);
            return (
              <tr
                key={key}
                tabIndex={0}
                onClick={(event) => {
                  const target = event.target as Element;
                  if (!target.closest("a,button,input,label")) onOpen(lead);
                }}
                onKeyDown={(event) => {
                  if (event.target === event.currentTarget && event.key === "Enter") onOpen(lead);
                }}
                className={`cursor-pointer border-t border-line hover:bg-surface-raised max-md:relative max-md:block max-md:rounded-card max-md:border max-md:bg-surface max-md:py-3 max-md:pl-11 max-md:pr-3 ${picked.includes(key) ? "bg-accent-subtle" : ""}`}
              >
                <td className="w-10 px-3 align-middle max-md:absolute max-md:left-0 max-md:top-4">
                  {checking ? null : (
                    <Checkbox
                      aria-label={`Pick ${customer.name}`}
                      checked={picked.includes(key)}
                      onChange={() => toggle(key)}
                    />
                  )}
                </td>
                <td className={CELL}>
                  <div className="flex items-center gap-3">
                    <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="xs" />
                    <div className="min-w-0">
                      <Link
                        href={hrefOf(lead)}
                        scroll={false}
                        className="break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
                      >
                        {customer.name}
                      </Link>
                      {customer.kind !== "company" || fresh.has(customer.rank) ? (
                        <p className="flex items-center gap-2 text-xs text-ink-muted">
                          {customer.kind !== "company" ? KIND_LABEL[customer.kind] : null}
                          {fresh.has(customer.rank) ? <Badge tone="teal">New</Badge> : null}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className={CELL}>
                  {checking ? (
                    <>
                      <Checking />
                      <CheckingFound customer={customer} />
                    </>
                  ) : (
                    <p className="line-clamp-2 max-w-md text-ink">
                      {customer.why || "No reason read yet"}
                    </p>
                  )}
                </td>
                <td className={CELL}>{rating ? <FitBadge rating={rating} /> : null}</td>
                <td className={CELL}>{checking ? null : <CheckMarks customer={customer} />}</td>
                <td className={CELL}>
                  {person ? (
                    <div className="flex items-center gap-2">
                      <Avatar name={person.name} size="xs" />
                      <div className="min-w-0">
                        <p className="text-ink">{person.name}</p>
                        {person.title ? (
                          <p className="max-w-52 truncate text-xs text-ink-muted">{person.title}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : checking ? null : (
                    <span className="text-ink-muted">Nobody found yet</span>
                  )}
                </td>
                <td className={CELL}>{checking ? null : <LeadStatus lead={lead} />}</td>
                <td className={`${CELL} whitespace-nowrap text-ink-muted max-lg:hidden`}>
                  {foundDay(customer.found_at)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
