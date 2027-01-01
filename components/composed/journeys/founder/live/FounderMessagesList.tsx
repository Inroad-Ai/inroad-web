"use client";

import { useState } from "react";

import { EmailRow } from "@/components/composed/journeys/founder/emails/EmailRow";
import { PickBar } from "@/components/composed/journeys/founder/emails/PickBar";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs } from "@/components/ui/Tabs";
import { TickGroup } from "@/components/ui/TickGroup";
import { usePagination } from "@/hooks/usePagination";
import type { FounderContact } from "@/lib/api-client/client";
import { EMAIL_GROUPS, emailGroup, type EmailGroup } from "@/lib/founder/emails";
import { filterContacts, MESSAGE_TABS, messageTab, type MessageTab } from "@/lib/founder/outreach";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";
import { useGoals } from "@/lib/workspace/goals";

/** The customers a founder started to write to, whatever happened to the search since, with
 * tabs by where each email is, a search, a filter and picking several. */
export function FounderMessagesList({ contacts }: { contacts: FounderContact[] }) {
  const { active } = useGoals();
  const [tab, setTab] = useState<MessageTab>("all");
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<EmailGroup[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const kept = contacts.filter((c) => !hidden.includes(emailGroup(c)));
  const shown = filterContacts(kept, tab, query);
  const pages = usePagination(shown, ROWS_PAGE, JSON.stringify([tab, query, hidden]));
  if (contacts.length === 0) return null;
  const clear = () => {
    setTab("all");
    setQuery("");
    setHidden([]);
  };
  const count = (id: MessageTab) =>
    id === "all" ? kept.length : kept.filter((c) => messageTab(c.status) === id).length;
  const tabs = MESSAGE_TABS.filter((t) => t.id === "all" || t.id === tab || count(t.id) > 0);
  // A hidden row is never acted on.
  const chosen = shown.filter((c) => picked.includes(c.person_id));

  return (
    <section aria-label="Customers you write to" className="mb-8 space-y-4">
      <Tabs
        items={tabs.map((t) => ({ id: t.id, label: t.label, count: count(t.id) }))}
        activeId={tab}
        phoneColumns={tabs.length === 4 ? 2 : 3}
        onChange={(id) => setTab(id as MessageTab)}
      />
      {needsTools(contacts.length) ? (
        <ListTools
          find={{
            label: "Search by company, person or subject",
            value: query,
            onChange: setQuery,
          }}
          panel={{
            result: `Show ${shown.length} ${shown.length === 1 ? "email" : "emails"}`,
            active: hidden.length,
            children: (
              <TickGroup
                label="Email"
                total={contacts.length}
                options={EMAIL_GROUPS.map((group) => ({
                  id: group.id,
                  label: group.label,
                  checked: !hidden.includes(group.id),
                  count: contacts.filter((c) => emailGroup(c) === group.id).length,
                }))}
                onChange={(id, on) =>
                  setHidden(
                    on ? hidden.filter((each) => each !== id) : [...hidden, id as EmailGroup],
                  )
                }
              />
            ),
          }}
          onClear={query || hidden.length ? clear : undefined}
        />
      ) : null}
      {shown.length === 0 ? (
        <NoMatch total={contacts.length} many="emails" onClear={clear} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {pages.pageItems.map((contact) => (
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
      <Pagination {...pages} onChange={pages.setPage} />
      <PickBar goalId={active?.id ?? null} picked={chosen} onClear={() => setPicked([])} />
    </section>
  );
}
