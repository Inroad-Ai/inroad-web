import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { TextLink } from "@/components/ui/TextLink";
import { companyKey, domainOf, KIND_LABEL, webLink } from "@/lib/founder/customers";
import type { CompanyLead } from "@/lib/founder/companies";
import type { ProductRef } from "@/lib/data/founder";
import { foundWho, logoOf, peopleOf, placeOf } from "@/lib/founder/facts";
import { ratingOf, rulesLine } from "@/lib/founder/fit";
import { isChecking } from "@/lib/founder/live";
import { sizeBand, SIZE_SHORT } from "@/lib/founder/size";

import { FitBadge } from "../fit/FitBadge";
import { NextStepButton } from "../shared/NextStepButton";
import { FundingNote } from "../shared/FundingNote";
import { SocialLinks } from "../shared/SocialLinks";
import { Checking, CheckingFound } from "./CheckingRow";
import { LeadStatus } from "./LeadStatus";

const HEAD = "h-11 whitespace-nowrap px-3 text-left font-sans-medium text-ink-muted";
// Until the whole table fits, a row is a card that wraps: the name and the reason each take a line, and the small
// facts share the rest.
const CELL = "px-3 py-2 align-middle max-xl:p-0";
const WHOLE_LINE = `${CELL} max-xl:w-full`;

/** A fact their website does not say, with the website to look for it. Hidden on a card, where a
 * missing fact needs no place. */
function Blank({ url }: { url: string | null | undefined }) {
  const site = webLink(url);
  return (
    <span className="whitespace-normal text-xs text-ink-muted max-xl:hidden">
      {site ? (
        <TextLink href={site} external>
          Not on their website
        </TextLink>
      ) : (
        "Not on their website"
      )}
    </span>
  );
}

/** A row per company: why now, where it is, who we found and the one next step. The rest opens in the side
 * panel. Where the table does not fit, each row is a card. */
export function CustomersTable({
  target,
  runId,
  hrefOf,
  leads,
  all = leads,
  fresh = new Set(),
  picked,
  onPick,
  onOpen,
}: {
  target: ProductRef;
  /** The run whose read made the list (`listRunId`), for writing to one. */
  runId: string;
  /** The company's page. */
  hrefOf: (lead: CompanyLead) => string;
  leads: CompanyLead[];
  /** The whole list when `leads` is one page of it, so the columns stay the same on every page. */
  all?: CompanyLead[];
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

  // A column no company has anything for is only empty space.
  const placed = all.some((lead) => placeOf(lead.customer));
  const sized = all.some((lead) => sizeBand(lead.customer.staff) !== "unknown");
  const headings = [
    "Company",
    "Why now",
    "Match",
    ...(placed ? ["Location"] : []),
    ...(sized ? ["Team size"] : []),
    "Who we found",
    "Next step",
  ];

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
            {headings.map((heading) => (
              <th key={heading} scope="col" className={HEAD}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-xl:grid max-xl:gap-3 max-sm:grid-cols-1 sm:max-xl:grid-cols-2">
          {leads.map((lead) => {
            const { customer } = lead;
            const [person] = peopleOf(customer);
            const size = sizeBand(customer.staff);
            const place = placeOf(customer);
            const { industry, links } = customer.facts ?? {};
            const started = lead.reached || (lead.contact && lead.contact.status !== "none");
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
                    <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="sm" />
                    <div className="min-w-0 max-xl:flex max-xl:flex-1 max-xl:flex-wrap max-xl:items-center max-xl:gap-x-2">
                      <Link
                        href={hrefOf(lead)}
                        scroll={false}
                        className="break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
                      >
                        {customer.name}
                      </Link>
                      <p className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                        {industry ??
                          (customer.kind !== "company" ? KIND_LABEL[customer.kind] : null)}
                        {fresh.has(customer.rank) ? <Badge tone="teal">New</Badge> : null}
                        <SocialLinks links={links} name={customer.name} />
                      </p>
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
                    <>
                      <p className="text-ink xl:min-w-40 2xl:max-w-md sm:line-clamp-3">
                        {customer.why || "No reason read yet"}
                      </p>
                      <FundingNote customer={customer} />
                    </>
                  )}
                </td>
                <td className={`${CELL} max-xl:empty:hidden`}>
                  {rating ? (
                    <div className="max-xl:flex max-xl:flex-wrap max-xl:items-center max-xl:gap-2">
                      <FitBadge rating={rating} />
                      <p className="text-xs text-ink-muted xl:sr-only">{rulesLine(customer)}</p>
                    </div>
                  ) : null}
                </td>
                {placed ? (
                  <td className={`${CELL} text-ink max-xl:text-xs max-xl:empty:hidden`}>
                    {place ?? (checking ? null : <Blank url={customer.url} />)}
                  </td>
                ) : null}
                {sized ? (
                  <td
                    className={`${CELL} whitespace-nowrap text-ink max-xl:text-xs max-xl:empty:hidden`}
                  >
                    {size !== "unknown" ? (
                      SIZE_SHORT[size]
                    ) : checking ? null : (
                      <Blank url={customer.url} />
                    )}
                  </td>
                ) : null}
                <td
                  className={`${CELL} max-xl:order-2 max-xl:min-w-0 max-xl:grow max-xl:basis-3/5 max-xl:empty:hidden`}
                >
                  {person ? (
                    <div className="flex items-center gap-2">
                      <Avatar name={person.name} src={person.photo_url} size="sm" />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 text-ink">
                          {person.name}
                          <SocialLinks links={person.links} name={person.name} />
                        </p>
                        <p className="text-xs text-ink-muted xl:max-w-44">{foundWho(customer)}</p>
                      </div>
                    </div>
                  ) : checking ? null : (
                    <span className="text-ink-muted">Nobody found yet</span>
                  )}
                </td>
                <td className={`${CELL} max-xl:order-3 max-xl:empty:hidden`}>
                  {checking ? null : (
                    <div className="flex flex-wrap items-center gap-2">
                      {started ? <LeadStatus lead={lead} /> : null}
                      <NextStepButton
                        target={target}
                        runId={runId}
                        customer={customer}
                        contact={lead.contact}
                      />
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
