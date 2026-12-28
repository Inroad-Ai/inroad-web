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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PIPELINE_STAGES.map((stage) => (
            <ApplicationsColumn key={stage} stage={stage} />
          ))}
        </div>
      </JobGoalGate>
    </>
  );
}
