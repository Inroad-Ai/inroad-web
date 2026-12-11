"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { JOURNEYS } from "@/lib/journeys/suggest";
import { ALL_PEOPLE } from "@/lib/workspace/fixtures";
import { useGoals } from "@/lib/workspace/goals";
import { useMessages } from "@/lib/workspace/messages";
import { bestWarm, useNotRelevant, useSaved } from "@/lib/workspace/people-state";
import { useRequests } from "@/lib/workspace/requests";
import type { JourneyKey, Person, PersonKind } from "@/lib/workspace/types";

type Tab = "suggested" | "saved" | "talking";

const goalLabel = (g: string) => JOURNEYS[g as JourneyKey]?.name ?? g;

function Row({ p, saved, onSave }: { p: Person; saved: boolean; onSave: () => void }) {
  const warm = bestWarm(p);
  return (
    <li className="flex flex-wrap items-start gap-3 px-4 py-4">
      <Avatar name={p.name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/contacts/${p.id}`} className="font-sans-semibold text-ink hover:underline">
            {p.name}
          </Link>
          <Badge tone="neutral">{p.kind}</Badge>
          {warm ? <Badge tone="teal">Warm path: {warm.strength}</Badge> : null}
        </div>
        <p className="text-sm text-ink-muted">{p.headline}</p>
        {p.why[0] ? (
          <p className="mt-1 text-sm text-ink">
            <Claim claim={p.why[0]} />
          </p>
        ) : null}
        {p.goals && p.goals.length > 0 ? (
          <p className="mt-1 text-xs text-ink-faint">For: {p.goals.map(goalLabel).join(", ")}</p>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Button size="xs" variant="quiet" onClick={onSave} aria-pressed={saved}>
          {saved ? "Saved" : "Save"}
        </Button>
        <Button size="xs" href={`/contacts/${p.id}`}>
          View
        </Button>
      </div>
    </li>
  );
}

function PeopleBody() {
  const { goals, journey } = useGoals();
  const { threads } = useMessages();
  const { requests } = useRequests();
  const { email } = useMessages();
  const [saved, setSaved] = useSaved();
  const [dismissed] = useNotRelevant();
  const [tab, setTab] = useState<Tab>("suggested");
  const [kind, setKind] = useState<PersonKind | "All">("All");
  const [goalId, setGoalId] = useState("all");

  const talking = new Set<string>([
    ...threads.filter((t) => t.status !== "Draft").map((t) => t.personId),
    ...requests
      .filter((r) => r.fromEmail === email && r.state === "Accepted" && r.toPersonId)
      .map((r) => r.toPersonId as string),
  ]);

  const goal = goals.find((g) => g.id === goalId);
  const fitsGoal = (p: Person) =>
    !goal ||
    !p.goals ||
    p.goals.length === 0 ||
    p.goals.some(
      (g) =>
        g === goal.journey || g === goal.id || goal.text.toLowerCase().includes(g.toLowerCase()),
    );
  const mine = (p: Person) => (p.goals?.includes(journey) ? 0 : 1);

  const pool =
    tab === "saved"
      ? ALL_PEOPLE.filter((p) => saved.includes(p.id))
      : tab === "talking"
        ? ALL_PEOPLE.filter((p) => talking.has(p.id))
        : ALL_PEOPLE.filter(
            (p) => !saved.includes(p.id) && !dismissed.includes(p.id) && !talking.has(p.id),
          ).sort((a, b) => mine(a) - mine(b));
  const shown = pool.filter((p) => (kind === "All" || p.kind === kind) && fitsGoal(p));
  const kinds = Array.from(new Set(ALL_PEOPLE.map((p) => p.kind)));

  const empty = {
    suggested: [
      "No one to suggest right now",
      "We suggest people only with a reason that is not just a shared job title.",
    ],
    saved: ["You have not saved anyone yet", "Save people from Suggested to keep them here."],
    talking: [
      "No conversations yet",
      "People you have written to, or who accepted an introduction, show here.",
    ],
  }[tab];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: "suggested", label: "Suggested" },
            { id: "saved", label: "Saved", count: saved.length },
            { id: "talking", label: "In conversation", count: talking.size },
          ]}
          activeId={tab}
          onChange={(id) => setTab(id as Tab)}
        />
        <div className="flex flex-wrap gap-2">
          {goals.length > 0 ? (
            <Select
              aria-label="Filter by goal"
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
            >
              <option value="all">All goals</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.text.length > 40 ? `${g.text.slice(0, 40)}...` : g.text}
                </option>
              ))}
            </Select>
          ) : null}
          <Select
            aria-label="Filter by kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as PersonKind | "All")}
          >
            <option value="All">All kinds</option>
            {kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </Select>
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyBlock
          title={empty[0]}
          action={
            kind !== "All" || goalId !== "all" ? (
              <Button
                variant="quiet"
                size="sm"
                onClick={() => {
                  setKind("All");
                  setGoalId("all");
                }}
              >
                Clear filters
              </Button>
            ) : tab !== "suggested" ? (
              <Button variant="quiet" size="sm" onClick={() => setTab("suggested")}>
                See suggested
              </Button>
            ) : undefined
          }
        >
          {empty[1]}
        </EmptyBlock>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {shown.map((p) => (
            <Row
              key={p.id}
              p={p}
              saved={saved.includes(p.id)}
              onSave={() =>
                setSaved(saved.includes(p.id) ? saved.filter((x) => x !== p.id) : [...saved, p.id])
              }
            />
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-ink-muted">
        <Link href="/contacts/requests" className="underline underline-offset-4">
          Introduction requests
        </Link>
        {" and "}
        <Link href="/contacts/keep-in-touch" className="underline underline-offset-4">
          Keep in touch
        </Link>
      </p>
    </div>
  );
}

export function PeoplePage() {
  return (
    <Screen what="your people">
      <PageTitle
        title="People"
        sub="People worth meeting, each with the reason, and how you could reach them."
      />
      <PeopleBody />
    </Screen>
  );
}
