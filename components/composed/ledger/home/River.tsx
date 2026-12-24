"use client";

import { useRef } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import type { PageKey } from "@/lib/ledger/types";
import { closePopover, togglePopover } from "@/lib/ledger/ui-store";
import { riverPath } from "@/lib/ledger/work-river";
import type { RiverStep } from "@/lib/ledger/work-river";

import { usePipeline } from "../shell/PipelineContext";
import { Bone } from "../ui/Bone";
import { Button } from "../ui/Button";
import { Popover } from "../ui/Popover";

const WIDTH = 1140;
const HEIGHT = 92;

interface RiverProps {
  steps: RiverStep[];
  /** While it loads, only the first numbers are known. */
  known?: number;
}

export function River({ steps, known = steps.length }: RiverProps) {
  const part = WIDTH / steps.length;
  return (
    <section className="riv" aria-label="Your pipeline">
      <div className="rvt">
        {steps.map((step, index) =>
          index < known ? (
            <Step key={step.name} step={step} index={index} next={steps[index + 1]} />
          ) : (
            <div key={step.name}>
              <Bone width={34} height={16} />
              <span>{step.name}</span>
            </div>
          ),
        )}
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="river-fill" x1="0" x2="1">
            <stop offset="0" className="rv0" />
            <stop offset="0.5" className="rv1" />
            <stop offset="1" className="rv2" />
          </linearGradient>
        </defs>
        <path
          d={riverPath(
            steps.map((step) => step.count),
            WIDTH,
            HEIGHT,
          )}
          fill="url(#river-fill)"
        />
        {steps.slice(1).map((step, index) => (
          <path key={step.name} className="rvl" d={`M${part * (index + 1)} 0V${HEIGHT}`} />
        ))}
      </svg>
    </section>
  );
}

function Step({ step, index, next }: { step: RiverStep; index: number; next?: RiverStep }) {
  const router = useRouter();
  const { pipeline, info, data } = usePipeline();
  const anchor = useRef<HTMLButtonElement>(null);
  const id = `stage-${index}`;
  const go = (page: PageKey) => {
    closePopover();
    router.push(pageHref(pipeline, page));
  };
  const isMap = pipeline === "map";
  const places: [string, PageKey][] = isMap
    ? [
        ["See the companies", "list"],
        ["See the companies", "list"],
        ["See the companies", "list"],
        ["See what changed", "changes"],
        ["See your questions", "board"],
        ["Read the answers", "reply"],
      ]
    : [
        [`See the ${info.unit}`, "list"],
        [`See the ${info.unit}`, "list"],
        [`Read the ${info.draftWord}s`, "write"],
        ["See where they are", "board"],
        ["See where they are", "board"],
        ["See where they are", "board"],
      ];
  const [label, page] = places[index] ?? [`Open ${data.pageNames.board}`, "board"];
  return (
    <>
      <button
        type="button"
        ref={anchor}
        data-tip={step.tip}
        aria-haspopup="dialog"
        onClick={() => togglePopover(id)}
      >
        <b>{step.count}</b>
        <span>{step.name}</span>
      </button>
      <Popover id={id} anchor={anchor} className="wide" label={step.name}>
        <div className="stg0">
          <b>{step.count}</b>
          <span>{step.name}</span>
          <small>{step.tip}</small>
        </div>
        {next ? (
          <p className="mu">
            {next.count} of these {step.count} went on to “{next.name}”.
          </p>
        ) : null}
        <div className="pmf">
          <Button small look="primary" onClick={() => go(page)}>
            {label}
          </Button>
        </div>
      </Popover>
    </>
  );
}
