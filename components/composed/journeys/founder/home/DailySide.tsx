import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";
import type { FounderContact } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";
import type { WeekItem } from "@/lib/founder/daily";

import { SoonTag } from "../SoonTag";

/** The newest answer, with a way straight to the conversation. */
export function AnswerCard({ contact, more }: { contact: FounderContact; more: number }) {
  return (
    <section className="rounded-card border border-accent-line bg-gradient-to-b from-surface to-accent-subtle p-5">
      <p className="flex items-center gap-2 text-sm font-sans-semibold text-accent-hover">
        <Ic n="mail" size="s" />
        {contact.name} answered
      </p>
      <h2 className="mt-2 break-words text-lg font-sans-semibold text-ink">
        {contact.customer.name} wrote back
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        {[contact.title, contact.customer.name].filter(Boolean).join(", ")}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button href={`/messages/${contact.person_id}/reply`}>Read the answer</Button>
        {more > 0 ? <span className="text-sm text-ink-muted">and {more} more</span> : null}
      </div>
    </section>
  );
}

export function ThisWeek({ items }: { items: WeekItem[] }) {
  return (
    <Panel title="This week">
      {items.length ? (
        <ul className="grid gap-1 text-sm">
          {items.map((item) => (
            <li key={item.key}>
              <Link href={item.href} className="flex gap-3 rounded-sm py-1 hover:bg-surface-raised">
                <span className="w-14 shrink-0 text-ink-muted">{listDate(item.at)}</span>
                <span className="min-w-0 break-words text-ink">{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">No email or call is set for this week.</p>
      )}
      <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
        Reminders
        <SoonTag />
      </p>
    </Panel>
  );
}
