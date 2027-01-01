"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { cancelSend, useFromAccount, useScheduledSends } from "@/lib/data/sending";

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** The queue, so nothing goes out that the person cannot see and stop. */
export function ScheduledSends() {
  const queue = useScheduledSends();
  const from = useFromAccount();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (queue.status === "loading") return <Skeleton className="h-24 rounded-nest" />;
  if (queue.status === "error") return <Notice size="xs">Could not load what is waiting.</Notice>;

  async function cancel(id: string) {
    setBusy(id);
    setError(null);
    try {
      await cancelSend(id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not cancel it.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      {error ? <Notice size="xs">{error}</Notice> : null}
      {queue.data.length === 0 ? (
        <EmptyState>Nothing is waiting to go out.</EmptyState>
      ) : (
        <>
          <p className="text-xs text-ink-muted">These go {from}.</p>
          {/* Wrapped, not truncated: the address and time are the point. */}
          <ul className="divide-y divide-line">
            {queue.data.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start gap-3 py-3">
                <div className="min-w-0 flex-1 basis-56 break-words">
                  <p className="text-sm font-sans-semibold text-ink">
                    {item.person_name}
                    {item.company_name ? ` at ${item.company_name}` : ""}
                  </p>
                  <p className="text-xs text-ink-muted">{item.email}</p>
                  <p className="text-xs text-ink-muted">{item.subject}</p>
                  {item.held_by ? (
                    <p className="text-xs text-ink">
                      Waits because &quot;{item.held_by}&quot; is paused or done.{" "}
                      <TextLink href="/settings#pipelines">Reopen it</TextLink> to send this.
                    </p>
                  ) : (
                    <p className="text-xs text-ink">{when(item.send_at)}</p>
                  )}
                </div>
                <Badge tone="neutral">{item.automatic ? "Automatic" : "You approved"}</Badge>
                <Button
                  size="sm"
                  variant="quiet"
                  loading={busy === item.id}
                  onClick={() => void cancel(item.id)}
                >
                  Cancel
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
