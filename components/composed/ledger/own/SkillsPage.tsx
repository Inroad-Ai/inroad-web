"use client";

import { useState } from "react";

import {
  inWords,
  isShown,
  openedJobs,
  SKILLS,
  skillsHeadline,
  skillsStore,
} from "@/lib/ledger/own-skills";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useWork } from "../shell/use-work";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { OwnPage } from "./OwnPage";
import { RunLine } from "./RunLine";
import { SkillBars } from "./SkillBars";
import { SkillGaps } from "./SkillGaps";
import { SkillJobs } from "./SkillJobs";
import { useRun } from "./use-run";

/** What the jobs in the list ask for, counted and compared with the resume. */
export function SkillsPage({ state }: LedgerPageProps) {
  const { items } = useWork();
  const { added, counted } = useStore(skillsStore);
  const [only, setOnly] = useState("");
  const total = items.length;
  const run = useRun(
    total,
    () => {
      skillsStore.set((current) => ({ ...current, counted: "Just now" }));
      showToast(`Read all ${total} job posts. The counts are up to date`);
    },
    220,
  );
  const missing = SKILLS.filter((skill) => !isShown(skill, added));
  const picked = missing.filter((skill) => !only || skill.name === only);
  const jobs = openedJobs(items, picked);
  const topFive = SKILLS.slice(0, 5).filter((skill) => isShown(skill, added)).length;
  return (
    <OwnPage
      page="asks"
      title="What jobs ask for"
      icon="bars"
      tip={`Counted in your ${total} jobs, compared with your resume. ${counted}`}
      state={state}
      isEmpty={total === 0}
      actions={
        <Button icon="ref" onClick={run.start} disabled={run.running}>
          Count again with new jobs
        </Button>
      }
    >
      {run.running ? (
        <RunLine
          text={`Reading the job post of ${items[run.step]?.name ?? "the next job"}`}
          detail={`${run.step + 1} of ${total}`}
          onStop={run.stop}
        />
      ) : null}
      <div className="hh">
        <div>
          <p className="big">{skillsHeadline(missing.length, openedJobs(items, missing).length)}</p>
          <p className="ld">
            You already show {inWords(topFive).toLowerCase()} of the five most asked skills.
          </p>
        </div>
      </div>
      <div className="hg2 w4">
        <div>
          <SkillBars total={total} added={added} only={only} onPick={setOnly} />
          <SkillJobs jobs={jobs} only={only} onAll={() => setOnly("")} />
        </div>
        <SkillGaps missing={missing} added={added} />
      </div>
    </OwnPage>
  );
}
