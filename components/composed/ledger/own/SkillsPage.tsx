"use client";

import { useState } from "react";

import {
  inWords,
  isShown,
  openedJobs,
  skillsHeadline,
  skillsIn,
  skillsStore,
} from "@/lib/ledger/own-skills";
import { resumeStore } from "@/lib/ledger/own-resume";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { PORTFOLIO, linkAdded } from "@/lib/ledger/work-settled";

import { useFirstDay } from "../shell/use-first-day";
import { useShownTime } from "../shell/use-shown-time";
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
  const work = useWork();
  const { items } = work;
  const shown = useShownTime();
  const { fresh } = useFirstDay();
  const hasResume = useStore(resumeStore).lines.length > 0;
  const { added: marked, counted } = useStore(skillsStore);
  const added = linkAdded(work) ? [...marked, PORTFOLIO] : marked;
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
  const skills = skillsIn(items, fresh, hasResume);
  const missing = skills.filter((skill) => !isShown(skill, added));
  const picked = missing.filter((skill) => !only || skill.name === only);
  const jobs = openedJobs(items, picked);
  const top = skills.slice(0, 5);
  const topShown = top.filter((skill) => isShown(skill, added)).length;
  return (
    <OwnPage
      page="asks"
      title="What jobs ask for"
      icon="bars"
      tip={`Counted in your ${total} jobs, compared with your resume. ${shown(counted)}`}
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
          <p className="big">
            {fresh && !hasResume
              ? `${skills[0]?.name ?? "Your work"} is what your jobs ask for most`
              : skillsHeadline(missing.length, openedJobs(items, missing).length)}
          </p>
          <p className="ld">
            {fresh && !hasResume
              ? "Add your resume, then you see which of these you already show."
              : `You already show ${inWords(topShown).toLowerCase()} of the ${inWords(top.length).toLowerCase()} most asked skills.`}
          </p>
        </div>
      </div>
      <div className="hg2 w4">
        <div>
          <SkillBars
            skills={skills}
            fresh={fresh}
            total={total}
            added={added}
            only={only}
            onPick={setOnly}
          />
          <SkillJobs jobs={jobs} only={only} onAll={() => setOnly("")} />
        </div>
        <SkillGaps missing={missing} added={marked} />
      </div>
    </OwnPage>
  );
}
