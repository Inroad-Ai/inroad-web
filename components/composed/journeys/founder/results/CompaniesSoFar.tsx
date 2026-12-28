"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { FitBadge } from "@/components/composed/journeys/founder/fit/FitBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import type { FounderCustomer } from "@/lib/api-client/client";
import { companyKey, domainOf } from "@/lib/founder/customers";
import { ratingOf } from "@/lib/founder/fit";
import { companiesHeading, emailLabel, type EmailTone } from "@/lib/founder/results";

const COLUMNS = [
  { key: "company", label: "Company" },
  { key: "why", label: "Why now" },
  { key: "fit", label: "Fit" },
  { key: "who", label: "Who to write to" },
  { key: "email", label: "Email" },
];

const TONE: Record<EmailTone, BadgeTone> = {
  success: "success",
  accent: "teal",
  warning: "warning",
  neutral: "neutral",
};

function Checking() {
  return (
    <span className="flex items-center gap-2 text-ink-muted">
      <Spinner />
      Checking...
    </span>
  );
}

function row(customer: FounderCustomer, href: string, open: () => void) {
  const { person } = customer.contact;
  const email = emailLabel(customer);
  const rating = ratingOf(customer);
  return {
    // By company, not number: while a search runs the numbers move and rows must not remount.
    id: companyKey(customer),
    onOpen: open,
    cells: {
      company: (
        <div className="flex items-center gap-3">
          <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="sm" />
          <Link
            href={href}
            className="min-w-0 break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
          >
            {customer.name}
          </Link>
        </div>
      ),
      why: customer.why ? (
        <p className="line-clamp-2 max-w-sm text-ink">{customer.why}</p>
      ) : customer.checking ? (
        <Checking />
      ) : (
        <span className="text-ink-muted">No reason read yet</span>
      ),
      fit: rating ? (
        <FitBadge rating={rating} />
      ) : (
        <span className="text-ink-muted">Not rated yet</span>
      ),
      who: person ? (
        <div className="flex items-center gap-2">
          <Avatar name={person.name} size="xs" />
          <span className="text-ink">{person.name}</span>
        </div>
      ) : customer.checking ? (
        <Checking />
      ) : (
        <span className="text-ink-muted">Nobody found yet</span>
      ),
      email: email ? (
        <Badge tone={TONE[email.tone]}>{email.label}</Badge>
      ) : customer.checking ? (
        <Checking />
      ) : (
        <span className="text-ink-muted">None</span>
      ),
    },
  };
}

/** The companies found, filling up while the search runs. */
export function CompaniesSoFar({
  customers,
  searching,
  hrefOf,
  action,
  footer,
}: {
  customers: FounderCustomer[];
  searching: boolean;
  hrefOf: (customer: FounderCustomer) => string;
  action?: ReactNode;
  footer?: ReactNode;
}) {
  const router = useRouter();
  return (
    <section className="overflow-hidden rounded-card border border-line bg-surface shadow-sm [&>div.overflow-x-auto]:rounded-none [&>div.overflow-x-auto]:border-x-0 [&>div.overflow-x-auto]:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2 role="status" className="text-base font-sans-semibold text-ink">
          {companiesHeading(searching, customers.length)}
        </h2>
        {action}
      </div>
      {customers.length ? (
        <DataTable
          columns={COLUMNS}
          rows={customers.map((customer) =>
            row(customer, hrefOf(customer), () => router.push(hrefOf(customer))),
          )}
        />
      ) : searching ? (
        <div className="border-t border-line px-5 py-4">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex items-center gap-4 py-3">
              <Skeleton className="h-7 w-7 rounded-sm" />
              <Skeleton className="h-2.5 w-1/4" />
              <Skeleton className="h-2.5 w-1/3" />
            </div>
          ))}
          <p className="text-sm text-ink-muted">They show here one by one.</p>
        </div>
      ) : (
        <p className="border-t border-line px-5 py-4 text-sm text-ink-muted">
          No company to show here.
        </p>
      )}
      {footer ? <div className="p-4">{footer}</div> : null}
    </section>
  );
}
