"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { FilterChip } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { progressOf, STATUS_LABEL, type Progress } from "@/lib/projects/projects";
import { useGoals } from "@/lib/workspace/goals";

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

const COLUMNS = [
  { key: "project", label: "Project" },
  { key: "progress", label: "Progress", className: "hidden md:table-cell" },
  { key: "status", label: "Status" },
];

function ProjectsBody() {
  const router = useRouter();
  const now = useNow();
  const { journey } = useGoals();
  const { projects, add } = useProjects();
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

  return (
    <div>
      <PageHeader
        title="Projects"
        icon="rocket"
        info="Ask for a result. IntroLee plans the steps and waits for you before anything is sent."
      />

      <Panel tone="accent">
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (sentence.trim().length >= 10) setPlanning(true);
          }}
        >
          <div className="min-w-0 flex-1 basis-72">
            <Input
              id="new-project"
              aria-label="What should IntroLee do?"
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
      </Panel>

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

      {rows.length === 0 ? (
        <EmptyBlock
          title={projects.length === 0 ? "No projects yet" : "No projects match"}
          action={
            projects.length === 0 ? (
              <Button
                size="sm"
                variant="quiet"
                onClick={() => document.getElementById("new-project")?.focus()}
              >
                Describe your first project
              </Button>
            ) : (
              <Button
                size="sm"
                variant="quiet"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Clear search and filter
              </Button>
            )
          }
        >
          {projects.length === 0
            ? "Describe an outcome above, or ask in Ask IntroLee. Larger requests become projects."
            : "Clear the search or pick another filter."}
        </EmptyBlock>
      ) : (
        <DataTable
          columns={COLUMNS}
          rows={rows.map((r) => ({
            id: r.id,
            onOpen: () => router.push(`/projects/${r.id}`),
            cells: {
              project: (
                <div className="min-w-0">
                  <Link href={`/projects/${r.id}`} className="font-sans-semibold text-ink">
                    {r.name}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-ink-muted">{r.sentence}</p>
                </div>
              ),
              progress: (
                <div className="w-40">
                  <RouteLine progress={r.progress} />
                </div>
              ),
              status: (
                <Badge tone={STATUS_TONE[r.progress.status]} dot>
                  {STATUS_LABEL[r.progress.status]}
                </Badge>
              ),
            },
          }))}
        />
      )}
    </div>
  );
}

export function ProjectsPage() {
  return (
    <Screen>
      <ProjectsBody />
    </Screen>
  );
}
