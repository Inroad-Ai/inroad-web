"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { BulkBar } from "@/components/composed/workspace/BulkBar";
import { usePagination } from "@/hooks/usePagination";
import { useSelection } from "@/hooks/useSelection";
import { Tabs } from "@/components/ui/Tabs";
import { JOURNEYS } from "@/lib/journeys/suggest";
import { dataSource } from "@/lib/data/flags";
import { usePeople } from "@/lib/data/people";
import { suggestedPeopleFor } from "@/lib/workspace/fixtures";
import { useGoals } from "@/lib/workspace/goals";
import { useMessages } from "@/lib/workspace/messages";
import { bestWarm, useNotRelevant, useSaved } from "@/lib/workspace/people-state";
import { useRequests } from "@/lib/workspace/requests";
import type { JourneyKey, Person, PersonKind } from "@/lib/workspace/types";

import { MeetPeopleList } from "./MeetPeople";

const PAGE_SIZE = 10;

type Tab = "suggested" | "saved" | "talking";

const goalLabel = (g: string) => JOURNEYS[g as JourneyKey]?.name ?? g;

function Row({
  p,
  saved,
  checked,
  onCheck,
  onSave,
}: {
  p: Person;
  saved: boolean;
  checked: boolean;
  onCheck: () => void;
  onSave: () => void;
}) {
  const warm = bestWarm(p);
  return (
    <li className="flex flex-wrap items-start gap-3 px-4 py-4">
      <Checkbox
        aria-label={`Select ${p.name}`}
        className="mt-3"
        checked={checked}
        onChange={onCheck}
      />
      <Avatar name={p.name} />
      <div className="min-w-[14rem] flex-1">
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
  const [dismissed, setDismissed] = useNotRelevant();
  const [tab, setTab] = useState<Tab>("suggested");
  const [kind, setKind] = useState<PersonKind | "All">("All");
  const [goalId, setGoalId] = useState("all");
  const [query, setQuery] = useState("");

  const talking = new Set<string>([
    ...threads.filter((t) => t.status !== "Draft").map((t) => t.personId),
    ...requests
      .filter((r) => r.fromEmail === email && r.state === "Accepted" && r.toPersonId)
      .map((r) => r.toPersonId as string),
  ]);

  const peopleState = usePeople();
  const allPeople = peopleState.status === "ready" ? peopleState.data : [];
  const suggested = dataSource("people") === "live" ? allPeople : suggestedPeopleFor(journey);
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
      ? allPeople.filter((p) => saved.includes(p.id))
      : tab === "talking"
        ? allPeople.filter((p) => talking.has(p.id))
        : suggested
            .filter((p) => !saved.includes(p.id) && !dismissed.includes(p.id) && !talking.has(p.id))
            .sort((a, b) => mine(a) - mine(b));
  const needle = query.trim().toLowerCase();
  const shown = pool.filter(
    (p) =>
      (kind === "All" || p.kind === kind) &&
      fitsGoal(p) &&
      (!needle || `${p.name} ${p.headline} ${p.companyName ?? ""}`.toLowerCase().includes(needle)),
  );
  const paging = usePagination(shown, PAGE_SIZE);
  const selection = useSelection(paging.pageItems.map((p) => p.id));
  const kinds = Array.from(new Set(suggested.map((p) => p.kind)));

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
      <div className="mb-3 max-w-xs">
        <Input
          type="search"
          aria-label="Search people"
          placeholder="Search by name, role or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <BulkBar count={selection.selected.length} onClear={selection.clear}>
        <Button
          size="xs"
          variant="quiet"
          onClick={() => {
            setSaved(Array.from(new Set([...saved, ...selection.selected])));
            selection.clear();
          }}
        >
          Save
        </Button>
        <Button
          size="xs"
          variant="quiet"
          onClick={() => {
            setDismissed(Array.from(new Set([...dismissed, ...selection.selected])));
            selection.clear();
          }}
        >
          Not relevant
        </Button>
      </BulkBar>
      {shown.length === 0 ? (
        <EmptyBlock
          title={empty[0]}
          action={
            kind !== "All" || goalId !== "all" || needle ? (
              <Button
                variant="quiet"
                size="sm"
                onClick={() => {
                  setKind("All");
                  setGoalId("all");
                  setQuery("");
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
        <>
          <div className="flex items-center gap-3 rounded-t-md border border-b-0 border-line bg-surface-raised px-4 py-2 text-xs text-ink-muted">
            <Checkbox
              aria-label="Select all people on this page"
              checked={selection.allSelected}
              onChange={selection.toggleAll}
            />
            Select all on this page
          </div>
          <ul className="divide-y divide-line rounded-b-md border border-line">
            {paging.pageItems.map((p) => (
              <Row
                key={p.id}
                p={p}
                checked={selection.isSelected(p.id)}
                onCheck={() => selection.toggle(p.id)}
                saved={saved.includes(p.id)}
                onSave={() =>
                  setSaved(
                    saved.includes(p.id) ? saved.filter((x) => x !== p.id) : [...saved, p.id],
                  )
                }
              />
            ))}
          </ul>
          <Pagination {...paging} onChange={paging.setPage} />
        </>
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
  const { active } = useGoals();
  const meet = active?.journey === "meet_people" && dataSource("meetPeople") === "live";
  if (meet) {
    return (
      <Screen what="your people">
        <MeetPeopleList />
      </Screen>
    );
  }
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
