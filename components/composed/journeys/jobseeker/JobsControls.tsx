"use client";

import { ListTools } from "@/components/ui/ListTools";
import { Tabs } from "@/components/ui/Tabs";
import { isFiltered, POSTED_WITHIN, WORKPLACE_WORDS, type JobFilters } from "@/lib/jobs/filters";
import {
  PIPELINE_STAGES,
  type CompanySort,
  type PipelineStage,
  type Workplace,
} from "@/lib/types/company";
import type { OverviewStats } from "@/lib/types/pipeline";
import { STAGE_WORDS, stageFrom } from "@/lib/workspace/stage-words";

const ANY = "";
const SORTS: { id: CompanySort; label: string }[] = [
  { id: "fit_desc", label: "Best fit" },
  { id: "posted_desc", label: "Newest posting" },
  { id: "created_desc", label: "Added last" },
  { id: "updated_desc", label: "Recently updated" },
  { id: "domain_asc", label: "Company A to Z" },
];

/** Stages, search, filters and order above the jobs. A stage with no job in it is left out. */
export function JobsControls({
  filters,
  onFilters,
  stage,
  onStage,
  stats,
  counted,
  shown,
  text,
  onText,
  sort,
  onSort,
  onClear,
}: {
  filters: JobFilters;
  onFilters: (next: JobFilters) => void;
  stage: PipelineStage | undefined;
  onStage: (next: PipelineStage | undefined) => void;
  stats: OverviewStats | null;
  /** Off while a search or filter narrows the list, since the server counts without them. */
  counted: boolean;
  /** How many stay with the filters on, for the button that closes them. */
  shown: number | null;
  text: string;
  onText: (next: string) => void;
  sort: CompanySort;
  onSort: (next: CompanySort) => void;
  onClear: () => void;
}) {
  const stages = PIPELINE_STAGES.filter((id) => !stats || stats.by_stage[id] > 0 || id === stage);
  return (
    <>
      <div className="min-w-0 max-w-full overflow-x-auto">
        <Tabs
          activeId={stage ?? "all"}
          onChange={(id) => onStage(stageFrom(id))}
          items={[
            { id: "all", label: "All", count: counted ? stats?.total_companies : undefined },
            ...stages.map((id) => ({
              id,
              label: STAGE_WORDS[id],
              count: counted ? stats?.by_stage[id] : undefined,
            })),
          ]}
        />
      </div>
      <ListTools
        find={{ label: "Search by job, company or place", value: text, onChange: onText }}
        filters={[
          {
            id: "workplace",
            label: "How the job is done",
            value: filters.workplace ?? ANY,
            options: [
              { id: ANY, label: "Remote or office" },
              ...(Object.keys(WORKPLACE_WORDS) as Workplace[]).map((id) => ({
                id,
                label: WORKPLACE_WORDS[id],
              })),
            ],
            onChange: (id) =>
              onFilters({ ...filters, workplace: (id || undefined) as Workplace | undefined }),
          },
          {
            id: "posted",
            label: "When it was posted",
            value: String(filters.postedWithinDays ?? ANY),
            options: [
              { id: ANY, label: "Posted any time" },
              ...POSTED_WITHIN.map(({ days, label }) => ({ id: String(days), label })),
            ],
            onChange: (id) => onFilters({ ...filters, postedWithinDays: Number(id) || undefined }),
          },
          {
            id: "order",
            label: "Order",
            value: sort,
            options: SORTS,
            onChange: (id) => onSort(id as CompanySort),
            isOrder: true,
          },
        ]}
        panel={{ result: shown === null ? "Show the jobs" : `Show ${shown}` }}
        onClear={isFiltered(filters) || text ? onClear : undefined}
      />
    </>
  );
}
