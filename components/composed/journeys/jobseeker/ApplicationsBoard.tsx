"use client";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { fetchOverviewStats } from "@/lib/api-client/client";
import { useLive } from "@/lib/data/use-live";
import { PIPELINE_STAGES } from "@/lib/types/company";

import { ApplicationsColumn } from "./ApplicationsColumn";
import { JobGoalGate } from "./JobGoalGate";

function Board() {
  const overview = useLive(
    (token, signal) => fetchOverviewStats(token, signal),
    "companies-overview",
  );
  if (overview.status === "ready" && overview.data.total_companies === 0) {
    return (
      <EmptyBlock
        title="No applications yet"
        action={
          <Button href="/companies" size="sm">
            Open Jobs
          </Button>
        }
      >
        Each job you find starts here, and you move it along as you hear back.
      </EmptyBlock>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {PIPELINE_STAGES.map((stage) => (
        <ApplicationsColumn key={stage} stage={stage} />
      ))}
    </div>
  );
}

export function ApplicationsBoard() {
  return (
    <>
      <PageHeader
        title="Applications"
        icon="kanban"
        info="Where each job stands."
        actions={
          <Button href="/messages" variant="quiet" size="sm">
            Read your notes
          </Button>
        }
      />
      <JobGoalGate>
        <Board />
      </JobGoalGate>
    </>
  );
}
