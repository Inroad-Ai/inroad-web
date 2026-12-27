"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import type { CompanySort } from "@/lib/types/company";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/types/company";
import type { OverviewStats } from "@/lib/types/pipeline";
import { STAGE_WORDS, stageFrom } from "@/lib/workspace/stage-words";

const SORTS: { id: CompanySort; label: string }[] = [
  { id: "updated_desc", label: "Recently updated" },
  { id: "updated_asc", label: "Oldest updated" },
  { id: "created_desc", label: "Newest first" },
  { id: "created_asc", label: "Oldest first" },
  { id: "domain_asc", label: "Website A to Z" },
  { id: "domain_desc", label: "Website Z to A" },
];

export function JobsControls({
  stage,
  onStage,
  counts,
  text,
  onText,
  onSearch,
  sort,
  onSort,
}: {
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
        className="ml-auto flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <Input
          type="search"
          aria-label="Search by website"
          placeholder="Search by website, like acme.com"
          value={text}
          onChange={(event) => onText(event.target.value)}
        />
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
