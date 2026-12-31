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
// Until the whole table fits, a row is a card that wraps: the name and the reason each take a line, and the small
// facts share the rest.
const CELL = "px-3 py-2 align-middle max-xl:p-0";
const WHOLE_LINE = `${CELL} max-xl:w-full`;

/** A row per company: why now, who to write to and where it is. The rest opens in the side
 * panel. Where the table does not fit, each row is a card. */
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
    <div className="xl:overflow-x-auto xl:rounded-card xl:border xl:border-line xl:bg-surface">
      {keys.length > 0 ? (
        <label className="mb-2 inline-flex min-h-11 cursor-pointer items-center gap-3 pl-3.5 text-sm text-ink xl:hidden">
          <Checkbox checked={allPicked} onChange={() => onPick(allPicked ? [] : keys)} />
          Pick all
        </label>
      ) : null}
      <table className="w-full text-sm max-xl:block">
        <thead className="bg-side max-xl:hidden">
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
            <th scope="col" className={HEAD}>
              Newest
            </th>
          </tr>
        </thead>
        <tbody className="max-xl:grid max-xl:gap-3 max-sm:grid-cols-1 sm:max-xl:grid-cols-2">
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
                className={`cursor-pointer border-t border-line hover:bg-surface-raised max-xl:relative max-xl:flex max-xl:flex-wrap max-xl:content-start max-xl:items-center max-xl:gap-x-3 max-xl:gap-y-2 max-xl:rounded-card max-xl:border max-xl:bg-surface max-xl:py-3 max-xl:pl-12 max-xl:pr-3 ${picked.includes(key) ? "bg-accent-subtle" : ""}`}
              >
                <td className="w-10 px-3 align-middle max-xl:absolute max-xl:left-0.5 max-xl:top-0.5 max-xl:p-0">
                  {checking ? null : (
                    <label className="grid cursor-pointer place-items-center max-xl:h-11 max-xl:w-11">
                      <Checkbox
                        aria-label={`Pick ${customer.name}`}
                        checked={picked.includes(key)}
                        onChange={() => toggle(key)}
                      />
                    </label>
                  )}
                </td>
                <td className={WHOLE_LINE}>
                  <div className="flex items-center gap-3">
                    <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="xs" />
                    <div className="min-w-0 max-xl:flex max-xl:flex-1 max-xl:flex-wrap max-xl:items-center max-xl:gap-x-2">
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
                <td className={WHOLE_LINE}>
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
                <td className={`${CELL} max-xl:empty:hidden`}>
                  {rating ? <FitBadge rating={rating} /> : null}
                </td>
                <td className={`${CELL} max-xl:empty:hidden`}>
                  {checking ? null : <CheckMarks customer={customer} />}
                </td>
                <td
                  className={`${CELL} max-xl:order-2 max-xl:min-w-0 max-xl:grow max-xl:basis-3/5 max-xl:empty:hidden`}
                >
                  {person ? (
                    <div className="flex items-center gap-2">
                      <Avatar name={person.name} size="xs" />
                      <div className="min-w-0">
                        <p className="text-ink">{person.name}</p>
                        {person.title ? (
                          <p className="truncate text-xs text-ink-muted xl:max-w-40 2xl:max-w-52">
                            {person.title}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : checking ? null : (
                    <span className="text-ink-muted">Nobody found yet</span>
                  )}
                </td>
                <td className={`${CELL} max-xl:order-3 max-xl:empty:hidden`}>
                  {checking ? null : <LeadStatus lead={lead} />}
                </td>
                <td
                  className={`${CELL} whitespace-nowrap text-ink-muted max-xl:order-1 max-xl:ml-auto max-xl:text-xs`}
                >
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
