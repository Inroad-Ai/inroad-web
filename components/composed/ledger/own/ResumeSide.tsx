"use client";

import { hasResult, linesFor } from "@/lib/ledger/own-resume";
import type { Resume, ResumeJob } from "@/lib/ledger/own-resume";
import { skillsStore } from "@/lib/ledger/own-skills";
import type { Item } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";
import { PORTFOLIO, linkAdded, linkAsked } from "@/lib/ledger/work-settled";

import { useWork } from "../shell/use-work";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { LinkField } from "./LinkField";

interface ResumeSideProps {
  fresh: boolean;
  items: Item[];
  resume: Resume;
  job: ResumeJob;
  onEdit: (id: string) => void;
}

/** What the job asks for and where the resume shows it, then two ways to make it stronger. */
export function ResumeSide({ fresh, items, resume, job, onEdit }: ResumeSideProps) {
  const marked = useStore(skillsStore).added.includes(PORTFOLIO);
  const hasPortfolio = linkAdded(useWork()) || marked;
  const lines = linesFor(resume, job);
  const where = (shown: string) => {
    const at = lines.findIndex((line) => line.id === shown);
    if (at >= 0) return `Line ${at + 1}`;
    if (shown === "tools") return resume.tools ? "Tools" : "";
    return shown === "Your note" ? shown : "";
  };
  const asks = items.some((item) => item.missing === PORTFOLIO)
    ? `${linkAsked(items)}.`
    : "Many design jobs ask for it.";
  const hasTests = lines.some((line) => line.id === "tests");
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
            <small>
              {hasPortfolio
                ? "It goes with every note that asks for it."
                : `${asks} One page is enough.`}
            </small>
            {hasPortfolio ? null : <LinkField about="Your resume" />}
          </li>
          {fresh && !hasTests ? null : (
            <li>
              <b>Say what changed after the test</b>
              <small>
                {hasResult(resume)
                  ? "Done. Your line about user tests has a number now."
                  : "“Fewer patients missed the date” is good. A number is better."}
              </small>
              {hasTests ? (
                <Button small onClick={() => onEdit("tests")}>
                  {hasResult(resume) ? "Change the number" : "Add the number"}
                </Button>
              ) : null}
            </li>
          )}
        </ul>
      </Section>
    </aside>
  );
}
