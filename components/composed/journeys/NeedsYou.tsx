"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { useLiveReview } from "@/lib/data/review";
import { draftKey } from "@/lib/outreach/batch";
import { useGoals } from "@/lib/workspace/goals";

import { messageWords } from "./messages/words";

const SHOWN = 3;

/** Drafts written and waiting to be read. */
export function NeedsYou() {
  const { items } = useLiveReview();
  const { journey } = useGoals();
  if (items.length === 0) return null;
  const { one } = messageWords(journey);
  const word = one.charAt(0).toUpperCase() + one.slice(1);

  return (
    <Panel
      tone="accent"
      title="Needs your yes"
      action={<span className="text-sm text-ink-muted">{items.length}</span>}
    >
      <ul className="grid gap-3">
        {items.slice(0, SHOWN).map((draft) => (
          <li key={draftKey(draft)} className="flex flex-wrap items-center gap-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-sans-semibold text-ink">
                {word} to {draft.person_name}
              </p>
              <p className="text-ink-muted">{draft.company_name ?? draft.company_domain ?? ""}</p>
            </div>
            <Button size="sm" variant="quiet" href={`/messages/new?person=${draft.person_id}`}>
              Read the {one}
            </Button>
          </li>
        ))}
      </ul>
      {items.length > SHOWN ? (
        <p className="mt-3 text-sm">
          <TextLink href="/messages">See all {items.length}</TextLink>
        </p>
      ) : null}
    </Panel>
  );
}
