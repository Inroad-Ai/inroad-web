"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { BulkBar } from "@/components/composed/workspace/BulkBar";
import { usePagination } from "@/hooks/usePagination";
import { useSelection } from "@/hooks/useSelection";
import { Tabs } from "@/components/ui/Tabs";
import { usePeople } from "@/lib/data/people";
import { useGoals } from "@/lib/workspace/goals";
import { useMessages } from "@/lib/workspace/messages";
import { useNotRelevant, useSaved } from "@/lib/workspace/people-state";
import type { Person, PersonKind } from "@/lib/workspace/types";

import { ListLoading } from "./MeetListStates";
import { MeetPeopleList } from "./MeetPeople";
import { PeopleTable } from "./PeopleTable";

const PAGE_SIZE = 10;

type Tab = "suggested" | "saved" | "talking";

function PeopleBody() {
  const { goals, journey } = useGoals();
  const { threads } = useMessages();
  const [saved, setSaved] = useSaved();
  const [dismissed, setDismissed] = useNotRelevant();
  const [tab, setTab] = useState<Tab>("suggested");
  const [kind, setKind] = useState<PersonKind | "All">("All");
  const [goalId, setGoalId] = useState("all");
  const [query, setQuery] = useState("");

  const talking = new Set<string>(
    threads.filter((t) => t.status !== "Draft").map((t) => t.personId),
  );

  const peopleState = usePeople();
  const allPeople = peopleState.status === "ready" ? peopleState.data : [];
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
        : allPeople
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
  const kinds = Array.from(new Set(allPeople.map((p) => p.kind)));

  const empty = {
    suggested: [
      "No one to suggest right now",
      "We suggest people only with a reason that is not just a shared job title.",
    ],
    saved: ["You have not saved anyone yet", "Save people from Suggested to keep them here."],
    talking: ["No conversations yet", "People you have written to show here."],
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
              aria-label="Filter by pipeline"
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
            >
              <option value="all">All pipelines</option>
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
            ) : (
              <Button href="/companies" variant="quiet" size="sm">
                Look at companies
              </Button>
            )
          }
        >
          {empty[1]}
        </EmptyBlock>
      ) : (
        <>
          <div className="flex items-center gap-3 px-1 py-2 text-xs text-ink-muted">
            <Checkbox
              aria-label="Select all people on this page"
              checked={selection.allSelected}
              onChange={selection.toggleAll}
            />
            Select all on this page
          </div>
          <PeopleTable
            people={paging.pageItems}
            isSelected={selection.isSelected}
            onSelect={selection.toggle}
            saved={saved}
            onSave={(id) =>
              setSaved(saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id])
            }
          />
          <Pagination {...paging} onChange={paging.setPage} />
        </>
      )}
    </div>
  );
}

export function PeoplePage() {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  const meet = active?.journey === "meet_people";
  const router = useRouter();
  const status = useSearchParams().get("status");
  // Conversations has its own page now; the old address keeps working. A general goal lists
  // its people with everything else it found.
  const elsewhere =
    meet && status === "in_touch"
      ? "/conversations"
      : active?.journey === "general"
        ? "/goal"
        : null;
  useEffect(() => {
    if (elsewhere) router.replace(elsewhere);
  }, [elsewhere, router]);
  if (elsewhere) return null;
  // Until the goals are read nobody knows whose list this is, so no journey's list is drawn.
  if (!goalsLoaded && !goalsFailed) return <ListLoading />;
  if (meet) {
    return (
      <Screen>
        <MeetPeopleList />
      </Screen>
    );
  }
  return (
    <Screen>
      <PageHeader
        title="People"
        icon="users"
        info="People worth meeting, each with the reason, and how you could reach them."
      />
      <PeopleBody />
    </Screen>
  );
}
