"use client";

import { useState } from "react";

import { EmailRow } from "@/components/composed/journeys/founder/emails/EmailRow";
import { PickBar } from "@/components/composed/journeys/founder/emails/PickBar";
import { ShowOnlyDrawer } from "@/components/composed/journeys/founder/emails/ShowOnlyDrawer";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Tabs } from "@/components/ui/Tabs";
import type { FounderContact } from "@/lib/api-client/client";
import { emailGroup, type EmailGroup } from "@/lib/founder/emails";
import { filterContacts, MESSAGE_TABS, messageTab, type MessageTab } from "@/lib/founder/outreach";
import { useGoals } from "@/lib/workspace/goals";

/** The customers a founder started to write to, whatever happened to the search since, with
 * tabs by where each email is, a search, a filter and picking several. */
export function FounderMessagesList({ contacts }: { contacts: FounderContact[] }) {
  const { active } = useGoals();
  const [tab, setTab] = useState<MessageTab>("all");
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<EmailGroup[]>([]);
  const [filtering, setFiltering] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  if (contacts.length === 0) return null;
  const kept = contacts.filter((c) => !hidden.includes(emailGroup(c)));
  const shown = filterContacts(kept, tab, query);
  const count = (id: MessageTab) =>
    id === "all" ? kept.length : kept.filter((c) => messageTab(c.status) === id).length;
  const tabs = MESSAGE_TABS.filter((t) => t.id === "all" || t.id === tab || count(t.id) > 0);
  // A hidden row is never acted on.
  const chosen = shown.filter((c) => picked.includes(c.person_id));

  return (
    <section aria-label="Customers you write to" className="mb-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          scrolls
          items={tabs.map((t) => ({ id: t.id, label: t.label, count: count(t.id) }))}
          activeId={tab}
          onChange={(id) => setTab(id as MessageTab)}
        />
        <div className="flex w-full max-w-md items-center gap-2">
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              aria-label="Search emails"
              placeholder="Search by company, person or subject"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Button
            variant="quiet"
            size="sm"
            className="border-solid"
            icon={<Ic n="filter" />}
            onClick={() => setFiltering(true)}
          >
            Show only
          </Button>
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyBlock
          title="No emails match"
          action={
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                setTab("all");
                setQuery("");
                setHidden([]);
              }}
            >
              Show all
            </Button>
          }
        >
          Try another tab or word.
        </EmptyBlock>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {shown.map((contact) => (
            <EmailRow
              key={contact.person_id}
              contact={contact}
              picked={picked.includes(contact.person_id)}
              onPick={(on) =>
                setPicked((now) =>
                  on ? [...now, contact.person_id] : now.filter((id) => id !== contact.person_id),
                )
              }
            />
          ))}
        </ul>
      )}
      <PickBar goalId={active?.id ?? null} picked={chosen} onClear={() => setPicked([])} />
      {filtering ? (
        <ShowOnlyDrawer
          contacts={contacts}
          hidden={hidden}
          shown={kept.length}
          onChange={setHidden}
          onClose={() => setFiltering(false)}
        />
      ) : null}
    </section>
  );
}
