"use client";

import { letterSent } from "@/lib/ledger/work-board";
import { CAME_OF_IT, OFFER_ROWS, PROMISES, SURE_ROWS } from "@/lib/ledger/work-done";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { Info } from "../ui/Info";
import { Section } from "../ui/Section";

import { DoneChecks } from "./DoneChecks";

/** The first block of a finished page. Each pipeline has its own kind of result. */
export function DoneResult() {
  const { pipeline } = usePipeline();
  const work = useWork();
  switch (pipeline) {
    case "find":
      return (
        <Section title="What came of it">
          <div className="kp3">
            {CAME_OF_IT.map((entry) => (
              <div key={entry.value}>
                <b>{entry.value}</b>
                <small>{entry.detail}</small>
              </div>
            ))}
          </div>
        </Section>
      );
    case "job":
      return (
        <Section title="What you asked for, and what they offer">
          <DoneChecks rows={OFFER_ROWS} label="Your wishes and their offer" />
        </Section>
      );
    case "meet":
      return (
        <Section title="Promises from the call">
          <ul className="ny2">
            {PROMISES.map((promise) => {
              const kept = promise.done || letterSent(work, promise.letter);
              return (
                <li key={promise.name}>
                  <i className={`ico ${kept ? "gr" : "am"}`}>
                    <Icon name={kept ? "check" : "clock"} size={16} />
                  </i>
                  <div>
                    <b>{promise.name}</b>
                    <small>{promise.who}</small>
                  </div>
                  <Chip tone={kept ? "gr" : "am"}>{kept ? "Done" : promise.state}</Chip>
                </li>
              );
            })}
          </ul>
        </Section>
      );
    case "map":
      return (
        <Section
          title="How sure we are"
          side={<Info text="Sure means a page we can link to, or two people who said the same" />}
        >
          <DoneChecks rows={SURE_ROWS} label="What we know, and how sure we are" />
        </Section>
      );
  }
}
