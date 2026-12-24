"use client";

import { fetchTodayQueue, type TodayItem } from "@/lib/api-client/client";

import { useHasJobGoal } from "./goals";
import { useLive } from "./use-live";
import type { Reloadable } from "./types";

export interface HomeRowData {
  id: string;
  title: string;
  why: string;
  href: string;
  cta: string;
}

function rowOf(item: TodayItem): HomeRowData {
  const name = item.homepage_title || item.domain;
  switch (item.kind) {
    case "reply":
      return {
        id: item.id,
        title: `${name} replied`,
        why: item.reason,
        href: `/companies/${item.company_id}`,
        cta: "Open company",
      };
    case "interview":
      return {
        id: item.id,
        title: `Interview with ${name}`,
        why: item.reason,
        href: `/companies/${item.company_id}`,
        cta: "Open company",
      };
    case "follow_up":
      return {
        id: item.id,
        title: `Follow up with ${item.contact?.name ?? name}`,
        why: item.reason,
        href: item.contact
          ? `/messages/${item.contact.person_id}`
          : `/companies/${item.company_id}`,
        cta: "Open message",
      };
    default:
      return {
        id: item.id,
        title: `Reach out at ${name}`,
        why: item.reason,
        href: item.contact
          ? `/messages/new?person=${item.contact.person_id}`
          : `/companies/${item.company_id}`,
        cta: item.contact ? `Write to ${item.contact.name.split(" ")[0]}` : "Open company",
      };
  }
}

/** What needs the user today, from the API. */
export function useToday(): Reloadable<{ rows: HomeRowData[]; snoozed: number }> {
  const job = useHasJobGoal();
  const live = useLive(
    async (token, signal) => {
      const queue = await fetchTodayQueue(token, signal);
      return { rows: queue.items.map(rowOf), snoozed: queue.snoozed };
    },
    "today",
    job === true,
  );
  if (job === false) {
    return { status: "ready", data: { rows: [], snoozed: 0 }, reload: live.reload };
  }
  return live;
}
