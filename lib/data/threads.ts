"use client";

import { fetchOutreachDrafts } from "@/lib/api-client/client";
import { newDraft, type Thread } from "@/lib/workspace/messages-machine";
import type { Person } from "@/lib/workspace/types";

import { useCompanies } from "./companies";
import { dataSource } from "./flags";
import { usePeople } from "./people";
import { useLive } from "./use-live";

const MAX_PEOPLE = 40;
const NONE: Thread[] = [];
const DAY_MS = 86_400_000;

function threadFrom(
  person: Person,
  rows: Awaited<ReturnType<typeof fetchOutreachDrafts>>,
): Thread | null {
  const emails = rows
    .filter((r) => r.channel === "email")
    .sort((a, b) => a.sequence_index - b.sequence_index);
  const current = emails[emails.length - 1];
  if (!current) return null;
  const sent = emails.filter((r) => r.sent_at);
  const base = newDraft({
    owner: "",
    personId: person.id,
    personName: person.name,
    personRole: person.headline,
    subject: current.subject ?? "",
    body: current.body,
    sources: person.why,
    maxMessages: Math.max(3, emails.length),
    recipient: person.email?.address,
  });
  const asSent = sent.map((r) => ({
    subject: r.subject ?? "",
    body: r.body,
    daysAgo: Math.max(0, Math.floor((Date.now() - Date.parse(r.sent_at as string)) / DAY_MS)),
  }));
  const lastSent = asSent[asSent.length - 1];
  return {
    ...base,
    status: current.sent_at ? "Sent" : "Draft",
    asSent,
    sequence: { max: base.sequence.max, sent: sent.length, active: sent.length > 0 },
    events: lastSent
      ? [{ id: `sent-${person.id}`, daysAgo: lastSent.daysAgo, text: "Sent.", tag: "Observed" }]
      : base.events,
  };
}

/** Threads for people the user has reached out to, read from saved outreach.
 * People at companies still in the first stage have none, so they are skipped. */
export function useLiveThreads(): Thread[] {
  const enabled = dataSource("people") === "live";
  const companies = useCompanies();
  const people = usePeople();
  const reached =
    enabled && companies.status === "ready" && people.status === "ready"
      ? people.data
          .filter((p) => {
            const c = companies.data.find((x) => x.id === p.companyId);
            return c?.pipeline && c.pipeline.stage !== "Researched";
          })
          .slice(0, MAX_PEOPLE)
      : [];
  const key = `threads:${reached.map((p) => p.id).join(",")}`;
  const state = useLive(
    async (token) => {
      const out = await Promise.all(
        reached.map(async (p) => threadFrom(p, await fetchOutreachDrafts(p.id, token))),
      );
      return out.filter((t): t is Thread => t !== null);
    },
    key,
    enabled && reached.length > 0,
  );
  return state.status === "ready" ? state.data : NONE;
}
