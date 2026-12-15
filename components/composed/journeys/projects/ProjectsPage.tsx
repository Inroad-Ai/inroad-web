"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { FilterChip } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { progressOf, STATUS_LABEL, type Progress } from "@/lib/projects/projects";
import { PROJECT_INITIAL, PROJECT_KEY, type ProjectState } from "@/lib/workspace/fixtures/founder";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

import { PlanCard } from "./PlanCard";
import { RouteLine } from "./RouteLine";
import { useNow, useProjects } from "./useProjects";

type Filter = "all" | Progress["status"];

export const STATUS_TONE: Record<Progress["status"], BadgeTone> = {
  running: "teal",
  waiting: "amber",
  paused: "neutral",
  done: "success",
  failed: "rose",
};

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "waiting", label: "Waiting for you" },
  { id: "running", label: "Running" },
  { id: "done", label: "Done" },
];

function ProjectsBody() {
  const now = useNow();
  const { journey } = useGoals();
  const { projects, add } = useProjects();
  const [founderProject] = useUserState<ProjectState>(PROJECT_KEY, PROJECT_INITIAL);
  const [sentence, setSentence] = useState("");
  const [planning, setPlanning] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(() => {
    const own = projects.map((p) => ({
      id: p.id,
      name: p.name,
      sentence: p.sentence,
      progress: progressOf(p, now),
    }));
    const order = { waiting: 0, running: 1, paused: 2, done: 3, failed: 4 } as const;
    return own
      .filter((r) => filter === "all" || r.progress.status === filter)
      .filter((r) => `${r.name} ${r.sentence}`.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => order[a.progress.status] - order[b.progress.status]);
  }, [projects, now, filter, query]);

  const showFounder =
    journey === "founder" &&
    (filter === "all" || filter === (founderProject.paused ? "paused" : "waiting")) &&
    founderProject.name.toLowerCase().includes(query.trim().toLowerCase());
  const waitingFounder = founderProject.drafts.filter((d) => d.state === "waiting").length;

  return (
    <div>
      <PageTitle
        title="Projects"
        sub="Ask for a result. Inroad plans the steps and waits for you before anything is sent."
      />

      <section className="rounded-md border border-line-strong bg-surface p-4">
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (sentence.trim().length >= 10) setPlanning(true);
          }}
        >
          <div className="min-w-0 flex-1 basis-72">
            <Input
              aria-label="What should Inroad do?"
              placeholder="For example: find 10 more companies like Ledgerline and the right person at each"
              value={sentence}
              onChange={(e) => {
                setSentence(e.target.value);
                setPlanning(false);
              }}
            />
          </div>
          <Button type="submit" disabled={sentence.trim().length < 10}>
            Plan it
          </Button>
        </form>
        {planning ? (
          <div className="mt-4 animate-fade-in">
            <PlanCard
              journey={journey}
              sentence={sentence.trim()}
              runLabel="Run as a project"
              onCancel={() => setPlanning(false)}
              onRun={() => {
                // The new project appears at the top of the list below and shows its own progress.
                add(sentence.trim(), journey);
                setSentence("");
                setPlanning(false);
              }}
            />
          </div>
        ) : null}
      </section>

      <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <FilterChip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </FilterChip>
          ))}
        </div>
        <div className="w-64 max-w-full">
          <Input
            aria-label="Search projects"
            placeholder="Search projects"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {rows.length === 0 && !showFounder ? (
        <EmptyBlock title={projects.length === 0 ? "No projects yet" : "No projects match"}>
          {projects.length === 0
            ? "Describe an outcome above, or ask in Ask Inroad. Larger requests become projects."
            : "Clear the search or pick another filter."}
        </EmptyBlock>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line bg-surface">
          {showFounder ? (
            <li>
              <Link
                href="/projects/p-1"
                className="flex flex-wrap items-center gap-4 px-4 py-3.5 transition-colors duration-fast hover:bg-surface-raised"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-sans-semibold text-ink">{founderProject.name}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {waitingFounder} drafts waiting for your approval.
                  </p>
                </div>
                <Badge tone={founderProject.paused ? "neutral" : "amber"} dot>
                  {founderProject.paused ? "Paused" : "Waiting for you"}
                </Badge>
              </Link>
            </li>
          ) : null}
          {rows.map((r) => (
            <li key={r.id}>
              <Link
                href={`/projects/${r.id}`}
                className="flex flex-wrap items-center gap-4 px-4 py-3.5 transition-colors duration-fast hover:bg-surface-raised"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-sans-semibold text-ink">{r.name}</p>
                  <p className="mt-0.5 truncate text-sm text-ink-muted">{r.sentence}</p>
                  <div className="mt-2 max-w-xs">
                    <RouteLine progress={r.progress} />
                  </div>
                </div>
                <Badge tone={STATUS_TONE[r.progress.status]} dot>
                  {STATUS_LABEL[r.progress.status]}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProjectsPage() {
  return (
    <Screen what="your projects">
      <ProjectsBody />
    </Screen>
  );
}
