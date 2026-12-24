"use client";

import { PLANS, planAdvice, planUse } from "@/lib/ledger/settings-choices";
import { weekPlan } from "@/lib/ledger/settings-store";
import type { PipelineKey } from "@/lib/ledger/types";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { useSettings } from "./use-settings";

const SENT_BEFORE: Record<PipelineKey, number> = { find: 2, job: 1, meet: 1, map: 2 };
const FOUND: Record<PipelineKey, string> = {
  find: "2 new companies",
  job: "1 new job",
  meet: "2 new people",
  map: "3 changes",
};

/** The box beside each part: what these settings mean right now. */
export function SetAside({ part }: { part: number }) {
  const { pipeline, info } = usePipeline();
  const work = useWork();
  const { settings } = useSettings();

  if (part === 0)
    return (
      <Section title="How others see you">
        <div className="mini">
          <p>
            <b>{settings.name}</b>
          </p>
          <p className="mu">{settings.line}</p>
        </div>
      </Section>
    );
  if (part === 1) {
    const week = weekPlan(settings);
    return (
      <Section title="This week with these times">
        {week.length ? (
          <ol className="wks">
            {week.map((entry) => (
              <li key={entry.day} className={entry.day === "Mon" ? "now" : undefined}>
                <b>{entry.day}</b>
                <span>
                  {entry.text}
                  {entry.day === "Mon" && settings.days[0] ? `, ${FOUND[pipeline]}` : ""}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mu">No day is on, so nothing new comes in.</p>
        )}
      </Section>
    );
  }
  if (part === 2) {
    const sent =
      SENT_BEFORE[pipeline] + work.messages.filter((message) => message.status === "sent").length;
    return (
      <Section title="Today">
        <div className="kp2">
          <div>
            <b>{sent}</b>
            <small>sent</small>
          </div>
          <div>
            <b>{Math.max(0, settings.dayMost - sent)}</b>
            <small>left for today</small>
          </div>
        </div>
      </Section>
    );
  }
  if (part === 4) {
    const plan = PLANS.find((entry) => entry.name === settings.plan);
    return (
      <Section title="At this speed">
        <p className="mu">{plan ? planAdvice(planUse(pipeline), plan) : ""}</p>
      </Section>
    );
  }
  const readers = settings.people.filter((person) => !person.waiting).map((person) => person.name);
  const lines =
    part === 3
      ? [
          {
            text: readers.length
              ? `You and ${readers.join(", ")} see your ${info.unit}`
              : `Only you see your ${info.unit}`,
            on: true,
          },
          { text: "People see a message only after you send it", on: true },
        ]
      : [
          { text: "Open lists and reports", on: true },
          { text: "Send messages", on: false },
        ];
  return (
    <Section title={part === 3 ? "Who can see what" : "A reader can"}>
      <ul className="wnt">
        {lines.map((line) => (
          <li key={line.text} className={line.on ? undefined : "no"}>
            <Icon name={line.on ? "check" : "x"} size={15} />
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
