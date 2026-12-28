"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { POSTED_WITHIN, WORKPLACE_WORDS, type JobFilters } from "@/lib/jobs/filters";
import {
  PIPELINE_STAGES,
  type CompanySort,
  type PipelineStage,
  type Workplace,
} from "@/lib/types/company";
import type { OverviewStats } from "@/lib/types/pipeline";
import { STAGE_WORDS, stageFrom } from "@/lib/workspace/stage-words";

const SORTS: { id: CompanySort; label: string }[] = [
  { id: "fit_desc", label: "Best fit" },
  { id: "posted_desc", label: "Newest posting" },
  { id: "created_desc", label: "Added last" },
  { id: "updated_desc", label: "Recently updated" },
  { id: "domain_asc", label: "Company A to Z" },
];

export function JobsControls({
  filters,
  onFilters,
  stage,
  onStage,
  counts,
  text,
  onText,
  onSearch,
  sort,
  onSort,
}: {
  filters: JobFilters;
  onFilters: (next: JobFilters) => void;
  stage: PipelineStage | undefined;
  onStage: (next: PipelineStage | undefined) => void;
  /** Server counts; null hides them, as while a search narrows the list. */
  counts: OverviewStats | null;
  text: string;
  onText: (next: string) => void;
  onSearch: () => void;
  sort: CompanySort;
  onSort: (next: CompanySort) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="max-w-full overflow-x-auto">
        <Tabs
          activeId={stage ?? "all"}
          onChange={(id) => onStage(stageFrom(id))}
          items={[
            { id: "all", label: "All", count: counts?.total_companies },
            ...PIPELINE_STAGES.map((id) => ({
              id,
              label: STAGE_WORDS[id],
              count: counts?.by_stage[id],
            })),
          ]}
        />
      </div>
      <form
        className="flex w-full flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <div className="min-w-56 flex-1">
          <Input
            type="search"
            aria-label="Search your jobs"
            placeholder="Job, company or place"
            value={text}
            onChange={(event) => onText(event.target.value)}
          />
        </div>
        <Select
          aria-label="How the job is done"
          value={filters.workplace ?? ""}
          onChange={(event) =>
            onFilters({ ...filters, workplace: (event.target.value || undefined) as Workplace })
          }
        >
          <option value="">Remote or office</option>
          {(Object.keys(WORKPLACE_WORDS) as Workplace[]).map((id) => (
            <option key={id} value={id}>
              {WORKPLACE_WORDS[id]}
            </option>
          ))}
        </Select>
        <Select
          aria-label="When it was posted"
          value={filters.postedWithinDays ?? ""}
          onChange={(event) =>
            onFilters({ ...filters, postedWithinDays: Number(event.target.value) || undefined })
          }
        >
          <option value="">Posted any time</option>
          {POSTED_WITHIN.map(({ days, label }) => (
            <option key={days} value={days}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Sort"
          value={sort}
          onChange={(event) => onSort(event.target.value as CompanySort)}
        >
          {SORTS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </form>
    </div>
  );
}
