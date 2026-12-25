"use client";

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import type { PipelineKey } from "@/lib/ledger/types";
import { closePopover, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

import { usePipeline } from "./PipelineContext";
import { useRunText } from "./use-run-text";
import { useShownTime } from "./use-shown-time";

interface CheckPlan {
  steps: { name: string; found: string }[];
  start: string;
  result: string;
  show: string;
}

const PLANS: Record<PipelineKey, CheckPlan> = {
  find: {
    steps: [
      { name: "Company news", found: "8 new pages" },
      { name: "Job posts", found: "12 new posts" },
      { name: "Reviews of chats", found: "3 new" },
      { name: "Email addresses", found: "2 to check" },
    ],
    start: "Look for new companies now",
    result: "1 new company fits",
    show: "Show me the company",
  },
  job: {
    steps: [
      { name: "Job boards", found: "19 new posts" },
      { name: "Company pages", found: "4 new" },
      { name: "Jobs you applied to", found: "Still open" },
    ],
    start: "Look for new jobs now",
    result: "2 new jobs fit",
    show: "Show me the jobs",
  },
  meet: {
    steps: [
      { name: "Podcasts and talks", found: "2 new" },
      { name: "Posts by founders", found: "14 new" },
      { name: "Events near you", found: "1 new" },
    ],
    start: "Look for new people now",
    result: "1 new person fits",
    show: "Show me the person",
  },
  map: {
    steps: [
      { name: "Price pages", found: "14 pages" },
      { name: "Company registers", found: "2 countries" },
      { name: "News", found: "31 new pages" },
    ],
    start: "Compare the pages now",
    result: "1 more price changed",
    show: "Show me the change",
  },
};

const STEP_TIME = 900;

/** Looks for anything new, step by step, and links to what it found. */
export function CheckButton({ onDone }: { onDone?: (pipeline: PipelineKey) => void }) {
  const { pipeline, data } = usePipeline();
  const runText = useRunText();
  const shown = useShownTime();
  const router = useRouter();
  const anchor = useRef<HTMLButtonElement>(null);
  const open = useStore(uiStore).popover === "check";
  const [step, setStep] = useState(-1);
  const plan = PLANS[pipeline];
  const running = step >= 0 && step < plan.steps.length;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (step + 1 === plan.steps.length) onDone?.(pipeline);
      setStep(step + 1);
    }, STEP_TIME);
    return () => window.clearTimeout(timer);
  }, [running, step, plan, onDone, pipeline]);

  const mark = (index: number) => {
    if (step < 0 || index > step) return <Icon name="clock" size={15} />;
    return index < step ? <Icon name="check" size={15} /> : <span className="sn" />;
  };
  const status = (index: number, found: string) => {
    if (step < 0) return "Read at 08:10";
    if (index < step) return found;
    return index === step ? "Reading now" : "Next";
  };

  return (
    <>
      <button
        type="button"
        className="b"
        ref={anchor}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={data.verbs.check}
        onClick={() => togglePopover("check")}
      >
        {running ? <span className="sn" /> : <Icon name="ref" size={16} />}
        <span>{data.verbs.check}</span>
      </button>
      <Popover id="check" anchor={anchor} align="end" className="wide" label={data.verbs.check}>
        <small className="pmh">{runText(shown(data.verbs.updated))}</small>
        <ul className="cks0" aria-live="polite">
          {plan.steps.map((entry, index) => (
            <li key={entry.name}>
              {mark(index)}
              <b>{entry.name}</b>
              <small>{status(index, entry.found)}</small>
            </li>
          ))}
        </ul>
        <div className="pmf">
          {step < 0 ? (
            <>
              <Button small look="primary" icon="ref" onClick={() => setStep(0)}>
                {plan.start}
              </Button>
              <small>A few seconds. You can go on working.</small>
            </>
          ) : running ? (
            <small>You can close this. We go on in the background.</small>
          ) : (
            <>
              <b>{plan.result}</b>
              <Button
                small
                look="primary"
                onClick={() => {
                  closePopover();
                  router.push(pageHref(pipeline, pipeline === "map" ? "changes" : "list"));
                }}
              >
                {plan.show}
              </Button>
            </>
          )}
        </div>
      </Popover>
    </>
  );
}
