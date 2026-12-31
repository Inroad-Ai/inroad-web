import Link from "next/link";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";
import type { FounderCustomer } from "@/lib/api-client/client";
import { domainOf } from "@/lib/founder/customers";
import { foundWho, logoOf, peopleOf, placeOf } from "@/lib/founder/facts";
import { ratingOf, rulesLine } from "@/lib/founder/fit";
import { foundLine, isChecking } from "@/lib/founder/live";
import { sizeBand, SIZE_LABEL } from "@/lib/founder/size";

import { FitBadge } from "../fit/FitBadge";
import { FundingNote } from "./FundingNote";
import { SocialLinks } from "./SocialLinks";

/** "Health software, Leeds, 11 to 50 people": only the facts there are. */
export function factLine(customer: FounderCustomer): string[] {
  const size = sizeBand(customer.staff);
  return [
    customer.facts?.industry,
    placeOf(customer),
    size === "unknown" ? null : SIZE_LABEL[size],
    customer.facts?.founded ? `Since ${customer.facts.founded}` : null,
  ].filter((fact): fact is string => Boolean(fact));
}

/** One company worth writing to: why now, who was found and the one next step. */
export function CompanyCard({
  customer,
  href,
  action,
  highlight = false,
}: {
  customer: FounderCustomer;
  href: string;
  /** The next step. */
  action?: ReactNode;
  highlight?: boolean;
}) {
  const checking = isChecking(customer);
  const rating = ratingOf(customer);
  const people = peopleOf(customer);
  const facts = factLine(customer);
  const rules = checking ? "" : rulesLine(customer);
  return (
    <article
      className={`flex h-full flex-col rounded-card border bg-surface p-4 shadow-sm ${
        highlight
          ? "border-accent-line bg-gradient-to-b from-surface to-accent-subtle"
          : "border-line"
      }`}
    >
      <div className="flex items-start gap-3">
        <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="md" />
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            scroll={false}
            className="break-words text-base font-sans-semibold text-ink underline-offset-4 hover:underline"
          >
            {customer.name}
          </Link>
          {facts.length ? <p className="text-xs text-ink-muted">{facts.join(" · ")}</p> : null}
        </div>
        {rating ? <FitBadge rating={rating} /> : null}
      </div>
      {checking ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
          <Spinner label="Checking" />
          {foundLine(customer) ?? "Checking whether they fit"}
        </p>
      ) : (
        <div className="mt-3 text-sm">
          <p className="line-clamp-3 text-ink">{customer.why || "No reason read yet"}</p>
          <FundingNote customer={customer} />
        </div>
      )}
      {rules ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
          <span className="text-success">
            <Ic n="check" size="xs" />
          </span>
          {rules}
        </p>
      ) : null}
      {people.length ? (
        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
          <span className="flex -space-x-2">
            {people.slice(0, 3).map((person) => (
              <Avatar key={person.name} name={person.name} src={person.photo_url} size="sm" />
            ))}
          </span>
          <span className="min-w-0 flex-1 text-sm">
            <span className="block truncate font-sans-semibold text-ink">{people[0].name}</span>
            <span className="block truncate text-xs text-ink-muted">{foundWho(customer)}</span>
          </span>
          <SocialLinks links={people[0].links} name={people[0].name} />
        </div>
      ) : null}
      {action && !checking ? <div className="mt-auto pt-3">{action}</div> : null}
    </article>
  );
}
