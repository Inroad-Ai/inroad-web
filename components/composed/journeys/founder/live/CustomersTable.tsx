import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ExternalLinkIcon } from "@/components/ui/Icons";
import type { FounderCustomer } from "@/lib/api-client/client";
import { usesCompetitors, type FounderCompetitor } from "@/lib/founder/competitors";
import { customerHref, firstSignal, KIND_LABEL, webLink } from "@/lib/founder/customers";
import type { ContactState, Lead } from "@/lib/founder/leads";
import { statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const STATE: Record<ContactState, { label: string; tone: BadgeTone }> = {
  ready: { label: "Ready", tone: "success" },
  unsure: { label: "Email unsure", tone: "warning" },
  none: { label: "No contact yet", tone: "neutral" },
};

const MESSAGE_TONE: Record<Exclude<ContactStatus, "none">, BadgeTone> = {
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

function domainOf(url: string | null | undefined, name: string): string {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : name;
  } catch {
    return name;
  }
}

/** Company, Signals, Buyer, Why now, Status. Status is the message once one is started,
 * otherwise whether the lead can be contacted. */
export function CustomersTable({
  runId,
  competitors,
  leads,
  picked,
  onPick,
}: {
  runId: string;
  competitors: FounderCompetitor[];
  leads: Lead[];
  picked: FounderCustomer | null;
  onPick: (customer: FounderCustomer) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="text-2xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="w-1/5 px-3 py-2 font-sans-medium">Company</th>
            <th className="w-1/4 px-3 py-2 font-sans-medium">Signals</th>
            <th className="w-1/6 px-3 py-2 font-sans-medium">Buyer</th>
            <th className="w-1/4 px-3 py-2 font-sans-medium">Why now</th>
            <th className="w-1/6 px-3 py-2 font-sans-medium">Status</th>
            <th className="w-20 px-3 py-2 font-sans-medium">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {leads.map(({ customer, contact, state }) => {
            const { person } = customer.contact;
            const signal = firstSignal(customer);
            const active = customer === picked;
            const uses = usesCompetitors(customer, competitors);
            const message = contact && contact.status !== "none" ? contact : null;
            return (
              <tr
                key={customer.rank}
                className={`cursor-pointer hover:bg-surface-raised ${active ? "bg-surface-raised" : ""}`}
                onClick={(event) => {
                  // Links and buttons inside the row keep their own action.
                  if ((event.target as HTMLElement).closest("a, button")) return;
                  onPick(customer);
                }}
              >
                <td className="px-3 py-3 align-top">
                  <div className="flex items-start gap-2.5">
                    <CompanyLogo
                      logoUrl={null}
                      seed={domainOf(customer.url, customer.name)}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <span className="flex items-start gap-1.5 break-words font-sans-semibold text-ink">
                        <Link
                          href={customerHref(runId, customer.rank)}
                          className="underline underline-offset-4"
                        >
                          {customer.name}
                        </Link>
                        {webLink(customer.url) ? (
                          <a
                            href={webLink(customer.url) ?? undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${customer.name}'s website`}
                            className="mt-0.5 shrink-0 text-ink-muted hover:text-ink"
                          >
                            <ExternalLinkIcon />
                          </a>
                        ) : null}
                      </span>
                      <p className="mt-0.5 text-xs text-ink-muted">{KIND_LABEL[customer.kind]}</p>
                      {uses.length > 0 ? (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Uses {[...new Set(uses.map((use) => use.competitor.name))].join(", ")}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="min-w-48 px-3 py-3 align-top text-ink-muted">
                  {signal ? <q className="line-clamp-3 break-words">{signal}</q> : "Not found"}
                </td>
                <td className="min-w-40 px-3 py-3 align-top">
                  {person ? (
                    <div className="flex items-start gap-2">
                      <Avatar name={person.name} size="xs" />
                      <div className="min-w-0">
                        <p className="text-ink">{person.name}</p>
                        {person.title ? (
                          <p className="text-xs text-ink-muted">{person.title}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <span className="text-ink-muted">Not found</span>
                  )}
                </td>
                <td className="min-w-56 px-3 py-3 align-top">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={`Why ${customer.name}: ${customer.why}`}
                    className="line-clamp-3 break-words text-left text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
                    onClick={() => onPick(customer)}
                  >
                    {customer.why}
                  </button>
                </td>
                <td className="px-3 py-3 align-top">
                  {message ? (
                    <Badge
                      tone={MESSAGE_TONE[message.status as Exclude<ContactStatus, "none">]}
                      dot
                    >
                      {statusLabel(message.status)}
                    </Badge>
                  ) : (
                    <Badge tone={STATE[state].tone} dot>
                      {STATE[state].label}
                    </Badge>
                  )}
                </td>
                <td className="px-3 py-3 align-top">
                  <Button
                    href={customerHref(runId, customer.rank)}
                    variant="quiet"
                    size="xs"
                    aria-label={`Open ${customer.name}`}
                  >
                    Open
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
