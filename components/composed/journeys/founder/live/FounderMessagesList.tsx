"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import type { FounderContact } from "@/lib/api-client/client";
import {
  filterContacts,
  MESSAGE_TABS,
  messageTab,
  statusLabel,
  type ContactStatus,
  type MessageTab,
} from "@/lib/founder/outreach";

const TONE: Record<ContactStatus, BadgeTone> = {
  none: "neutral",
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

const ACTION: Record<ContactStatus, string> = {
  none: "Write",
  draft: "Finish and send",
  scheduled: "Open",
  sent: "Open",
  contacted: "Open",
  replied: "Open",
};

/** The customers a founder started to write to, whatever happened to the search since, with
 * tabs by where each message is and a search. */
export function FounderMessagesList({ contacts }: { contacts: FounderContact[] }) {
  const [tab, setTab] = useState<MessageTab>("all");
  const [query, setQuery] = useState("");
  if (contacts.length === 0) return null;
  const shown = filterContacts(contacts, tab, query);
  const count = (id: MessageTab) =>
    id === "all" ? contacts.length : contacts.filter((c) => messageTab(c.status) === id).length;
  const tabs = MESSAGE_TABS.filter((t) => t.id === "all" || t.id === tab || count(t.id) > 0);

  return (
    <section aria-label="Customers you write to" className="mb-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={tabs.map((t) => ({ id: t.id, label: t.label, count: count(t.id) }))}
          activeId={tab}
          onChange={(id) => setTab(id as MessageTab)}
        />
        <div className="w-full max-w-xs">
          <Input
            type="search"
            aria-label="Search messages"
            placeholder="Search by company, person or subject"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyBlock
          title="No messages match"
          action={
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                setTab("all");
                setQuery("");
              }}
            >
              Show all
            </Button>
          }
        >
          Try another tab or word.
        </EmptyBlock>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {shown.map((contact) => (
            <li key={contact.person_id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <Avatar name={contact.named_buyer ? contact.name : contact.customer.name} />
              <div className="min-w-[12rem] flex-1">
                <Link
                  href={`/messages/${contact.person_id}`}
                  className="font-sans-semibold text-ink hover:underline"
                >
                  {contact.customer.name}
                </Link>
                <p className="truncate text-sm text-ink-muted">
                  {contact.named_buyer
                    ? [contact.name, contact.title].filter(Boolean).join(", ")
                    : "No buyer named"}
                  {contact.email ? ` · ${contact.email}` : " · No email yet"}
                </p>
                {contact.subject ? (
                  <p className="truncate text-sm text-ink">{contact.subject}</p>
                ) : null}
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge tone={TONE[contact.status]} dot>
                  {statusLabel(contact.status) ?? "Not started"}
                </Badge>
                <Link
                  href={
                    contact.status === "none" || contact.status === "draft"
                      ? `/messages/new?person=${contact.person_id}`
                      : `/messages/${contact.person_id}`
                  }
                  className="text-sm underline underline-offset-4"
                >
                  {ACTION[contact.status]}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
