"use client";

import Link from "next/link";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { useLiveReview } from "@/lib/data/review";

/** The drafts the agents and the person made, each opened on its
 * person's page, where it is edited and sent. Nothing is sent from here. */
function LiveReview() {
  const { items, loaded } = useLiveReview();
  if (!loaded) return <p className="text-sm text-ink-muted">Loading your drafts…</p>;
  if (items.length === 0) {
    return (
      <EmptyBlock
        title="Nothing is waiting for you"
        action={
          <Button href="/messages" variant="quiet" size="sm">
            Open messages
          </Button>
        }
      >
        Drafts appear here when Inroad writes them for you.
      </EmptyBlock>
    );
  }
  return (
    <ul className="divide-y divide-line rounded-md border border-line bg-surface">
      {items.map((d) => (
        <li key={`${d.person_id}-${d.sequence_index}`} className="p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-ink">
              <span className="font-sans-semibold">{d.person_name}</span>
              {d.person_title ? <span className="text-ink-muted">, {d.person_title}</span> : null}
              {d.company_name || d.company_domain ? (
                <span className="text-ink-muted"> at {d.company_name || d.company_domain}</span>
              ) : null}
            </p>
            <span className="text-xs text-ink-muted">
              {d.sequence_index === 0 ? "First message" : `Follow-up ${d.sequence_index}`}
            </span>
          </div>
          {d.subject ? (
            <p className="mt-2 text-sm font-sans-semibold text-ink">{d.subject}</p>
          ) : null}
          <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-ink-muted">{d.body}</p>
          <div className="mt-3">
            <Button href={`/messages/${d.person_id}`} size="sm">
              Read and send
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ReviewPage() {
  return (
    <Screen>
      <PageTitle
        title="Review"
        sub={
          <>
            Read each message before it goes.{" "}
            <Link href="/messages" className="underline underline-offset-4">
              All messages
            </Link>
          </>
        }
      />
      <LiveReview />
    </Screen>
  );
}
