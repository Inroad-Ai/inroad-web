"use client";

import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { useFounderSearch, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { useMatch } from "@/lib/data/match";
import { useGoals } from "@/lib/workspace/goals";

function Working({ children }: { children: string }) {
  return (
    <Panel title="Working now" action={<TextLink href="/live">Watch</TextLink>}>
      <p role="status" className="text-sm text-ink">
        {children}
      </p>
    </Panel>
  );
}

function JobWorking() {
  const match = useMatch();
  if (match.status !== "ready" || match.data.state !== "running") return null;
  const last = match.data.steps?.at(-1)?.label;
  return <Working>{`Finding jobs that fit you${last ? `. ${last}` : ""}`}</Working>;
}

function FounderSearching({ target }: { target: ProductRef }) {
  const search = useFounderSearch(target);
  const run = search.status === "ready" ? search.data : null;
  if (!run || (run.status !== "pending" && run.status !== "running")) return null;
  return <Working>{`Finding customers for ${run.product.name}`}</Working>;
}

function FounderWorking({ goalId }: { goalId: string }) {
  const { current } = useProductChoice(goalId);
  return current ? <FounderSearching target={{ goalId, productId: current.id }} /> : null;
}

export function WorkingNow() {
  const { active } = useGoals();
  if (active?.journey === "job_seeker") return <JobWorking />;
  if (active?.journey === "founder") return <FounderWorking goalId={active.id} />;
  return null;
}
