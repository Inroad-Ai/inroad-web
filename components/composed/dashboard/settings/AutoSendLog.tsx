"use client";

import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { RowList, RowListItem } from "@/components/ui/RowList";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetchAutoSendLog, type SendLogList } from "@/lib/api-client/client";
import { useAsyncResource } from "@/hooks/useAsyncResource";

const REASONS: Record<string, string> = {
  rules_allowed_it: "It met every rule, so it was scheduled.",
  follow_ups_stay_manual: "Follow-ups always wait for you.",
  evidence_not_strong_enough: "Nothing specific enough about them to build on.",
  address_not_verified: "The email address is not verified.",
  draft_needs_a_look: "The draft has a warning for you to check.",
  new_account_approves_first: "You have not yet approved five messages by hand.",
  you_stopped_it: "You stopped it before it went out.",
  goal_not_active: "Its pipeline is paused or done.",
};

const EMPTY: SendLogList = { items: [], total: 0 };

const reasonText = (code: string) => REASONS[code] ?? code.replaceAll("_", " ");

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Every decision automatic sending made, taken or refused, in plain words. */
export function AutoSendLog() {
  const { data, loading, error } = useAsyncResource<SendLogList>(
    EMPTY,
    (token, signal) => fetchAutoSendLog(token, signal),
    [],
    "Could not load the sending log.",
  );

  if (loading) return <Skeleton className="h-24 rounded-nest" />;
  if (error) return <Notice size="xs">{error}</Notice>;
  if (data.items.length === 0) {
    return (
      <EmptyState>Nothing yet. Decisions appear here once automatic sending is on.</EmptyState>
    );
  }

  return (
    <RowList>
      {data.items.map((entry) => (
        <RowListItem
          key={entry.id}
          title={reasonText(entry.reason)}
          detail={[when(entry.created_at), entry.person_name, entry.email]
            .filter(Boolean)
            .join(" · ")}
          trailing={
            <Badge tone={entry.action === "scheduled" ? "success" : "neutral"}>
              {entry.action === "scheduled" ? "Scheduled" : "Left for you"}
            </Badge>
          }
        />
      ))}
    </RowList>
  );
}
