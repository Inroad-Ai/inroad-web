"use client";

import { hasResult, linesFor } from "@/lib/ledger/own-resume";
import type { Resume, ResumeJob } from "@/lib/ledger/own-resume";
import { skillsStore } from "@/lib/ledger/own-skills";
import { useStore } from "@/lib/ledger/use-store";

import { useAsk } from "../shell/use-ask";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

interface ResumeSideProps {
  resume: Resume;
  job: ResumeJob;
  onEdit: (id: string) => void;
}

/** What the job asks for and where the resume shows it, then two ways to make it stronger. */
export function ResumeSide({ resume, job, onEdit }: ResumeSideProps) {
  const ask = useAsk();
  const hasPortfolio = useStore(skillsStore).added.includes("Portfolio link");
  const lines = linesFor(resume, job);
  const where = (shown: string) => {
    const at = lines.findIndex((line) => line.id === shown);
    if (at >= 0) return `Line ${at + 1}`;
    return shown === "tools" ? "Tools" : shown;
  };
  return (
    <aside>
      <Section title={`What ${job.name} asks for`}>
        <ul className="wnt">
          {job.asks.map((entry) => {
            const place = where(entry.shown);
            return (
              <li key={entry.ask} className={place ? "" : "no"}>
                <Icon name={place ? "check" : "x"} size={15} />
                <span>
                  <b>{entry.ask}</b>
                  <small>{place ? `Shown in: ${place}` : "Not shown yet"}</small>
                </span>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section
        title="Make it stronger"
        side={<AskMenu id="resume" label="Ask" about="Your resume" />}
      >
        <ul className="fx3">
          <li>
            <b>{hasPortfolio ? "Your portfolio link is in" : "Add a portfolio link"}</b>
            <small>6 of your 14 jobs ask for it. One page is enough.</small>
            {hasPortfolio ? null : (
              <Button
                small
                look="primary"
                onClick={() => ask("Write my portfolio page with me", "Your resume")}
              >
                Write the page with me
              </Button>
            )}
          </li>
          <li>
            <b>Say what changed after the test</b>
            <small>
              {hasResult(resume)
                ? "Done. Your line about user tests has a number now."
                : "“Fewer patients missed the date” is good. A number is better."}
            </small>
            {lines.some((line) => line.id === "tests") ? (
              <Button small onClick={() => onEdit("tests")}>
                {hasResult(resume) ? "Change the number" : "Add the number"}
              </Button>
            ) : null}
          </li>
        </ul>
      </Section>
    </aside>
  );
}
