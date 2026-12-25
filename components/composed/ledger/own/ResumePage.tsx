"use client";

import { useState } from "react";

import { downloadPdf } from "@/lib/ledger/own-files";
import { resumeBlocks, resumeJobs, resumeStore, RESUME_PERSON } from "@/lib/ledger/own-resume";
import { settingsStores } from "@/lib/ledger/settings-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useFirstDay } from "../shell/use-first-day";
import { useWork } from "../shell/use-work";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

import { OwnPage } from "./OwnPage";
import { ResumeFile } from "./ResumeFile";
import { ResumePaper } from "./ResumePaper";
import { ResumeSide } from "./ResumeSide";
import { ResumeStart } from "./ResumeStart";

/** One resume, put in the best order for each job. */
export function ResumePage({ state }: LedgerPageProps) {
  const resume = useStore(resumeStore);
  const [editing, setEditing] = useState("");
  const { fresh } = useFirstDay();
  const { items } = useWork();
  const { name, line } = useStore(settingsStores.of("job"));
  const person = fresh ? { name, line } : RESUME_PERSON;
  const jobs = resumeJobs(items, fresh);
  const job = jobs.find((entry) => entry.name === resume.job) ?? jobs[0];
  const save = () => {
    if (!job) return;
    const file = `${person.name || "Resume"}, ${job.name}.pdf`;
    downloadPdf(file, `${person.name}, resume`, resumeBlocks(resume, job, person));
    showToast(`Saved “${file}” to your downloads`);
  };
  return (
    <OwnPage
      page="resume"
      title="Your resume"
      icon="file"
      tip="One resume, put in the best order for each job"
      state={state}
      isEmpty={!job || resume.lines.length === 0}
      start={<ResumeStart />}
      actions={
        <>
          <ResumeFile label="Add a newer resume" />
          <Button icon="dl" onClick={save}>
            Download this version
          </Button>
        </>
      }
    >
      {job ? (
        <div className="rzg">
          <aside>
            <h2 className="h2">Your version for</h2>
            <div className="rzl">
              {jobs.map((entry) => (
                <button
                  key={entry.name}
                  type="button"
                  className={entry === job ? "on" : ""}
                  aria-pressed={entry === job}
                  onClick={() => {
                    setEditing("");
                    resumeStore.set((current) => ({ ...current, job: entry.name }));
                  }}
                >
                  <ItemMark name={entry.name} size={26} />
                  <span>
                    <b>{entry.name}</b>
                    <small>{resume.orders[entry.name] ? "Your own order" : entry.why}</small>
                  </span>
                </button>
              ))}
            </div>
            <p className="fn">We only change the order. We never add something you did not do.</p>
            {resume.file ? <p className="fn">Newest file: {resume.file}</p> : null}
          </aside>
          <ResumePaper
            person={person}
            resume={resume}
            job={job}
            editing={editing}
            onEdit={setEditing}
          />
          <ResumeSide fresh={fresh} items={items} resume={resume} job={job} onEdit={setEditing} />
        </div>
      ) : null}
    </OwnPage>
  );
}
