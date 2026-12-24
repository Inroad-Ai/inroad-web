"use client";

import { useRouter } from "next/navigation";

import { startSearch } from "@/lib/ledger/list-search";
import { pageHref } from "@/lib/ledger/routes";
import { letterSent } from "@/lib/ledger/work-board";
import { DONE_NEXT, DONE_STEPS } from "@/lib/ledger/work-done";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

export function DoneNext() {
  const { pipeline, data } = usePipeline();
  const work = useWork();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const act = useLedgerAction();
  const steps = data.done.next.map((step, index) => {
    const own = DONE_STEPS[pipeline][index];
    return { ...step, ...own, sent: Boolean(own?.letter) && letterSent(work, own?.letter ?? "") };
  });
  const first = steps.findIndex((step) => !step.sent);
  return (
    <Section title={DONE_NEXT[pipeline]}>
      <ul className="ny2">
        {steps.map((step, index) => (
          <li key={step.title}>
            <i className={step.sent ? "ico gr" : "ico"}>
              <Icon name={step.sent ? "check" : step.icon} size={16} />
            </i>
            <div>
              <b>{step.title}</b>
              <small>{step.detail}</small>
            </div>
            {step.sent ? (
              <Chip tone="gr">Sent today</Chip>
            ) : (
              <Button
                small
                look={index === first ? "primary" : "plain"}
                onClick={() => {
                  if (step.letter) return openMessage(step.letter);
                  if (!step.look) return act(step.action);
                  startSearch(pipeline, { choices: step.look, place: "Anywhere" });
                  router.push(pageHref(pipeline, "list"));
                }}
              >
                {step.label}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
