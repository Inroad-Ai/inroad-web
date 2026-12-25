"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { useFindCompanies } from "@/components/composed/dashboard/research/useFindCompanies";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatStrip } from "@/components/ui/StatStrip";
import { TextLink } from "@/components/ui/TextLink";
import { fetchCompanies, fetchOverviewStats } from "@/lib/api-client/client";
import { useMatch } from "@/lib/data/match";
import { useLive } from "@/lib/data/use-live";
import type { CompanySort, PipelineStage } from "@/lib/types/company";
import { stageFrom } from "@/lib/workspace/stage-words";

import { JobGoalGate } from "./JobGoalGate";
import { JobSearchStatus } from "./JobSearchStatus";
import { JobsControls } from "./JobsControls";
import { JobsTable } from "./JobsTable";
import { useSaved } from "./useJobseeker";

const PAGE_SIZE = 20;

export function JobsList() {
  return (
    <JobGoalGate>
      <Jobs />
    </JobGoalGate>
  );
}

function Jobs() {
  const initial = stageFrom(useSearchParams().get("stage"));
  const [stage, setStage] = useState(initial);
  const [sort, setSort] = useState<CompanySort>("updated_desc");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const list = useLive(
    (token, signal) =>
      fetchCompanies({ stage, sort, search, page, pageSize: PAGE_SIZE }, token, signal),
    `companies-page:${stage ?? "all"}:${sort}:${search}:${page}`,
  );
  const overview = useLive(
    (token, signal) => fetchOverviewStats(token, signal),
    "companies-overview",
  );
  const match = useMatch();
  const find = useFindCompanies();
  const { isSaved } = useSaved();

  const running = match.status === "ready" && match.data.state === "running";
  const stats = overview.status === "ready" ? overview.data : null;
  const data = list.status === "ready" ? list.data : null;
  const narrowed = stage !== undefined || search !== "";

  function showStage(next: PipelineStage | undefined) {
    setStage(next);
    setPage(1);
  }
  function showAll() {
    showStage(undefined);
    setSearch("");
    setText("");
  }

  const findButton = (
    <Button size="sm" loading={find.starting} disabled={running} onClick={find.findCompanies}>
      Find more jobs
    </Button>
  );

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Jobs"
        icon="briefcase"
        info="Companies with work that fits you."
        actions={findButton}
      />
      {find.missingProfile ? (
        <Notice boxed>
          Add your resume first, then we can search.{" "}
          <TextLink href="/resume">Add your resume</TextLink>
        </Notice>
      ) : find.error ? (
        <Notice boxed>{find.error}</Notice>
      ) : null}
      {match.status === "ready" ? <JobSearchStatus match={match.data} /> : null}

      {data && data.total === 0 && !narrowed ? (
        <EmptyBlock title="No jobs yet" action={findButton}>
          Press Find more jobs and we will look for openings that fit you.
        </EmptyBlock>
      ) : (
        <>
          <JobsControls
            stage={stage}
            onStage={showStage}
            counts={search ? null : stats}
            text={text}
            onText={setText}
            onSearch={() => {
              setSearch(text.trim());
              setPage(1);
            }}
            sort={sort}
            onSort={(next) => {
              setSort(next);
              setPage(1);
            }}
          />
          {list.status === "loading" ? (
            <div className="grid gap-2" role="status" aria-label="Loading jobs">
              <Skeleton className="h-14 w-full rounded-md" />
              <Skeleton className="h-14 w-full rounded-md" />
              <Skeleton className="h-14 w-full rounded-md" />
            </div>
          ) : list.status === "error" ? (
            <ErrorBlock what="your jobs" message={list.message} onRetry={list.reload} />
          ) : data && data.items.length === 0 ? (
            <EmptyBlock
              title="Nothing matches"
              action={
                <Button size="sm" variant="quiet" onClick={showAll}>
                  Show all
                </Button>
              }
            >
              No job matches this stage or website.
            </EmptyBlock>
          ) : data ? (
            <>
              <JobsTable items={data.items} isSaved={isSaved} />
              <Pagination
                page={page}
                pageCount={Math.max(1, Math.ceil(data.total / data.page_size))}
                total={data.total}
                pageSize={data.page_size}
                onChange={setPage}
              />
            </>
          ) : null}
          {stats ? (
            <StatStrip
              items={[
                { value: stats.total_companies, label: "companies" },
                { value: stats.by_stage.contacted, label: "contacted" },
                { value: stats.by_stage.interviewing, label: "in interview" },
              ]}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
