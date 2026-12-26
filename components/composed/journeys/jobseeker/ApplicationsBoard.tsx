"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { PIPELINE_STAGES } from "@/lib/types/company";

import { ApplicationsColumn } from "./ApplicationsColumn";
import { JobGoalGate } from "./JobGoalGate";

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
        <div className="grid gap-3 md:auto-cols-[minmax(15rem,1fr)] md:grid-flow-col md:overflow-x-auto md:pb-2">
          {PIPELINE_STAGES.map((stage) => (
            <ApplicationsColumn key={stage} stage={stage} />
          ))}
        </div>
      </JobGoalGate>
    </>
  );
}
