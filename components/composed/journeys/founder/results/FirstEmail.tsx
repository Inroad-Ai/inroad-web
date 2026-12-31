"use client";

import { WriteMessage } from "@/components/composed/journeys/founder/live/WriteMessage";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { leadsFrom } from "@/lib/founder/leads";

/** The way to the first email: to the company that is easiest to reach. */
export function FirstEmail({
  target,
  runId,
  customers,
  searching,
  onLeave,
}: {
  target: ProductRef;
  runId: string;
  customers: FounderCustomer[];
  searching: boolean;
  onLeave?: () => void;
}) {
  const contacts = useFounderContacts(target.goalId);
  const first = leadsFrom(
    customers.filter((customer) => !customer.checking),
    contacts.status === "ready" ? contacts.data : [],
    target.productId,
  )[0]?.customer;
  if (!first && !searching && !onLeave) return null;
  const person = first?.contact.person;
  const to = first ? [person?.name, person?.title, first.name].filter(Boolean).join(", ") : null;
  return (
    <section
      className={`flex flex-wrap items-center justify-between gap-3 rounded-card border bg-surface px-5 py-4 ${
        first ? "border-line shadow-sm" : "border-dashed border-line-strong"
      }`}
    >
      <div className="flex min-w-0 items-start gap-3 text-sm">
        <span className="mt-0.5 text-accent">
          <Ic n="mail" />
        </span>
        <div className="min-w-0">
          <p className="font-sans-semibold text-ink">Your first email</p>
          <p className="break-words text-ink-muted">
            {to
              ? `To ${to}`
              : searching
                ? "You can write it as soon as the first company is checked."
                : "There is no company to write to yet."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {onLeave ? (
          <Button size="sm" variant="quiet" onClick={onLeave}>
            Open my pipeline
          </Button>
        ) : null}
        {first ? (
          <WriteMessage
            key={first.url ?? first.name}
            target={target}
            runId={runId}
            customer={first}
            compact
            showStatus={false}
          />
        ) : null}
      </div>
    </section>
  );
}
