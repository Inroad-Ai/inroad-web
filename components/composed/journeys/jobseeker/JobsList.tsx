"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useFindCompanies } from "@/components/composed/dashboard/research/useFindCompanies";
import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { fetchCompanies, fetchOverviewStats } from "@/lib/api-client/client";
import { useHasJobGoal } from "@/lib/data/goals";
import { useMatch } from "@/lib/data/match";
import type { MatchSummary } from "@/lib/data/types";
import { useLive } from "@/lib/data/use-live";
import { isFiltered, NO_FILTERS, type JobFilters } from "@/lib/jobs/filters";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";
import type { CompanySort, PipelineStage } from "@/lib/types/company";
import { useGoals } from "@/lib/workspace/goals";
import { stageFrom } from "@/lib/workspace/stage-words";

import { JobFindings } from "./JobFindings";
import { JobGoalGate } from "./JobGoalGate";
import { JobsControls } from "./JobsControls";
import { JobSearchStatus } from "./JobSearchStatus";
import { JobsTable } from "./JobsTable";
import { useSaved } from "./useJobseeker";

const TYPING_PAUSE_MS = 300;
const PAGE = { title: "Jobs", icon: "briefcase", info: "Companies with work that fits you." };

export function JobsList() {
  const job = useHasJobGoal();
  if (job) return <Jobs />;
  return (
    <ListPage {...PAGE}>
      <JobGoalGate>{null}</JobGoalGate>
    </ListPage>
  );
}

/** What the empty list means: a search is on, one ended with nothing, or none has run. */
function NoJobs({ match, action }: { match: MatchSummary | null; action: ReactNode }) {
  if (match?.state === "running") {
    return (
      <EmptyBlock title="Looking for jobs that fit you">
        They appear here as they are found.
      </EmptyBlock>
    );
  }
  if (match?.state === "done") {
    return (
      <EmptyBlock title="The last search found no jobs that fit you" action={action}>
        Look wider with the choices above, or add more to your profile and search again.
      </EmptyBlock>
    );
  }
  return (
    <EmptyBlock title="No jobs yet" action={action}>
      Press Find more jobs and we will look for openings that fit you.
    </EmptyBlock>
  );
}

const companies = (count: number) => `${count} ${count === 1 ? "company" : "companies"}`;

function Jobs() {
  const goalId = useGoals().active?.id;
  const initial = stageFrom(useSearchParams().get("stage"));
  const [stage, setStage] = useState(initial);
  const [sort, setSort] = useState<CompanySort>("fit_desc");
  const [filters, setFilters] = useState<JobFilters>(NO_FILTERS);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // The filters beside it act at once, so typing does too, after a short pause.
  useEffect(() => {
    if (text.trim() === search) return;
    const timer = setTimeout(() => {
      setSearch(text.trim());
      setPage(1);
    }, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text, search]);

  const list = useLive(
    (token, signal) =>
      fetchCompanies({ stage, sort, search, page, pageSize: ROWS_PAGE, ...filters }, token, signal),
    `companies-page:${stage ?? "all"}:${sort}:${search}:${page}:${JSON.stringify(filters)}`,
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
  const narrowed = stage !== undefined || search !== "" || isFiltered(filters);
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  // Moving the last job off the last page leaves that page empty.
  const pastEnd = data !== null && data.items.length === 0 && data.total > 0 && page > pageCount;
  useEffect(() => {
    if (pastEnd) setPage(pageCount);
  }, [pastEnd, pageCount]);

  function change(apply: () => void) {
    apply();
    setPage(1);
  }
  function clear() {
    change(() => {
      setSearch("");
      setText("");
      setFilters(NO_FILTERS);
    });
  }
  function showAll() {
    clear();
    setStage(undefined);
  }

  const none = data !== null && data.total === 0 && !narrowed;
  const all = stats?.total_companies ?? data?.total ?? 0;
  const findButton = (
    <Button
      size="sm"
      loading={find.starting}
      disabled={running}
      onClick={() => void find.findCompanies()}
    >
      Find more jobs
    </Button>
  );

  return (
    <ListPage
      {...PAGE}
      actions={none ? null : findButton}
      above={
        <>
          {find.missingProfile ? (
            <Notice boxed>
              Add your resume first, then we can search.{" "}
              <TextLink href="/resume">Add your resume</TextLink>
            </Notice>
          ) : find.error ? (
            <Notice boxed>{find.error}</Notice>
          ) : null}
          {match.status === "ready" ? (
            <JobSearchStatus
              match={match.data}
              busy={find.starting}
              onWiden={(widen) => void find.findCompanies([widen])}
            />
          ) : null}
        </>
      }
      summary={
        data && !none
          ? narrowed
            ? `${data.total} of ${companies(Math.max(all, data.total))}`
            : companies(data.total)
          : undefined
      }
      detail={
        stats && !narrowed
          ? `${stats.by_stage.contacted} contacted, ${stats.by_stage.interviewing} in interview`
          : undefined
      }
      tools={
        !none && (narrowed || text !== "" || needsTools(all)) ? (
          <JobsControls
            filters={filters}
            onFilters={(next) => change(() => setFilters(next))}
            stage={stage}
            onStage={(next) => change(() => setStage(next))}
            stats={stats}
            counted={search === "" && !isFiltered(filters)}
            shown={data?.total ?? null}
            text={text}
            onText={setText}
            sort={sort}
            onSort={(next) => change(() => setSort(next))}
            onClear={clear}
          />
        ) : null
      }
      pages={
        data && data.items.length > 0
          ? { page, setPage, pageCount, total: data.total, pageSize: data.page_size }
          : undefined
      }
      below={goalId ? <JobFindings goalId={goalId} /> : null}
    >
      {list.status === "error" ? (
        <ErrorBlock what="your jobs" message={list.message} onRetry={list.reload} />
      ) : !data || pastEnd ? (
        <ListSkeleton label="Loading jobs" />
      ) : none ? (
        <NoJobs match={match.status === "ready" ? match.data : null} action={findButton} />
      ) : data.items.length === 0 ? (
        <NoMatch total={all} many="jobs" onClear={showAll} />
      ) : (
        <JobsTable items={data.items} isSaved={isSaved} searching={running} />
      )}
    </ListPage>
  );
}
