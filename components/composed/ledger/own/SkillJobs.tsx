"use client";

import type { Item } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";

import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { ItemMark } from "../ui/ItemMark";
import { Section } from "../ui/Section";

interface SkillJobsProps {
  jobs: Item[];
  only: string;
  onAll: () => void;
}

/** The jobs that open up once a missing skill is on the resume. */
export function SkillJobs({ jobs, only, onAll }: SkillJobsProps) {
  return (
    <Section
      title={only ? `What opens up with ${only.toLowerCase()}` : "What opens up when you add it"}
      className="tb1"
      side={
        only ? (
          <Button small look="quiet" onClick={onAll}>
            Show all
          </Button>
        ) : null
      }
    >
      {jobs.length ? (
        <table className="t2 cmp opn">
          <thead>
            <tr>
              <th>Job</th>
              <th>What is missing</th>
              <th>You show now</th>
              <th>Closes in</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} onClick={() => openPanel("item", String(job.index))}>
                <td>
                  <button type="button" className="f1">
                    <ItemMark name={job.name} size={24} />
                    <span>
                      <b>{job.name}</b>
                      <small>{job.sub}</small>
                    </span>
                  </button>
                </td>
                <td>
                  <Chip tone="am">{job.missing ?? ""}</Chip>
                </td>
                <td>
                  <span className="onp">You show </span>
                  {job.skills?.replace("/", " of ")}
                </td>
                <td>
                  <span className="onp">Closes in </span>
                  {job.daysLeft} days
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mu">No job in your list waits for this. Your resume covers them.</p>
      )}
    </Section>
  );
}
