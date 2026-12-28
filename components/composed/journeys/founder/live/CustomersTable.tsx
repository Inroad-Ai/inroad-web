import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { companyKey, domainOf, KIND_LABEL, listDate } from "@/lib/founder/customers";
import type { Lead } from "@/lib/founder/leads";
import { isChecking } from "@/lib/founder/live";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";

import { Checking, CheckingCompany, CheckingFound } from "./CheckingRow";
import { LeadStatus } from "./LeadStatus";
import { WriteMessage } from "./WriteMessage";

const COLUMNS = [
  { key: "company", label: "Company" },
  { key: "why", label: "Why now", className: "hidden md:table-cell" },
  { key: "who", label: "Write to" },
  { key: "status", label: "Where it is" },
  { key: "found", label: "Found", className: "hidden whitespace-nowrap lg:table-cell" },
];

/** A row per company: why now, who to write to and where it is. The rest opens in the drawer. */
export function CustomersTable({
  hrefOf,
  target,
  runId,
  leads,
  fresh = new Set(),
  onOpen,
}: {
  /** The company's page. */
  hrefOf: (lead: Lead) => string;
  target: ProductRef;
  runId: string;
  leads: Lead[];
  /** Numbers of the companies the newest search found first. */
  fresh?: ReadonlySet<number>;
  onOpen: (lead: Lead) => void;
}) {
  const rows = leads.map((lead) => {
    const { customer } = lead;
    const { person } = customer.contact;
    if (isChecking(customer)) return checkingCells(customer);
    return {
      // By company, not number: while a search runs the numbers move and rows must not remount.
      id: companyKey(customer),
      onOpen: () => onOpen(lead),
      cells: {
        company: (
          <div className="flex items-center gap-3">
            <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="sm" />
            <div className="min-w-0">
              <Link
                href={hrefOf(lead)}
                scroll={false}
                onClick={(event) => event.stopPropagation()}
                className="break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
              >
                {customer.name}
              </Link>
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                {KIND_LABEL[customer.kind]}
                {fresh.has(customer.rank) ? <Badge tone="teal">New</Badge> : null}
              </p>
            </div>
          </div>
        ),
        why: (
          <p className="line-clamp-2 max-w-md text-ink">{customer.why || "No reason read yet"}</p>
        ),
        who: person ? (
          <div className="flex items-center gap-2">
            <Avatar name={person.name} size="xs" />
            <div className="min-w-0">
              <p className="text-ink">{person.name}</p>
              {person.title ? (
                <p className="max-w-[14rem] truncate text-xs text-ink-muted">{person.title}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <span className="text-ink-muted">Nobody found yet</span>
        ),
        status: (
          <div className="flex flex-col items-start gap-2">
            <LeadStatus lead={lead} />
            <WriteMessage
              target={target}
              runId={runId}
              customer={customer}
              compact
              showStatus={false}
            />
          </div>
        ),
        found: <span className="text-ink-muted">{listDate(customer.found_at) || ""}</span>,
      },
    };
  });

  return <DataTable columns={COLUMNS} rows={rows} />;
}

/** The same row and place as a checked company, so it fills in without moving. It does not
 * open and has nothing to write yet. */
function checkingCells(customer: FounderCustomer) {
  return {
    id: companyKey(customer),
    cells: {
      company: <CheckingCompany customer={customer} />,
      why: <CheckingFound customer={customer} />,
      who: null,
      status: <Checking />,
      found: null,
    },
  };
}
