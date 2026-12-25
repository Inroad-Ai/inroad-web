"use client";

import { useRef } from "react";

import { useRouter } from "next/navigation";

import { isNewAccount } from "@/lib/ledger/account";
import { DATA, INFO } from "@/lib/ledger/data";
import { pageHref, setupHref } from "@/lib/ledger/routes";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PipelineKey } from "@/lib/ledger/types";
import { closeEverything, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { progressOf } from "@/lib/ledger/work-board";

import { Button } from "../ui/Button";
import { Bone } from "../ui/Bone";
import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

import { usePipeline } from "./PipelineContext";
import { SwitchWaiting } from "./SwitchWaiting";
import { useSaved } from "./use-saved";
import { useWork } from "./use-work";

const PROGRESS: Record<PipelineKey, string> = {
  find: "customers",
  job: "",
  meet: "people met",
  map: "answers",
};
export function PipelineSwitch({ firstDay }: { firstDay: boolean }) {
  const { pipeline, info, data } = usePipeline();
  const router = useRouter();
  const anchor = useRef<HTMLButtonElement>(null);
  const open = useStore(uiStore).popover === "switch";
  const { total } = data.goal;
  const saved = useSaved();
  const work = useWork();
  const { done, talking } = progressOf(pipeline, work);
  const startsNow = firstDay || (isNewAccount(work) && done + talking === 0);
  const progress = startsNow
    ? "Started today"
    : pipeline === "job"
      ? `${done} ${done === 1 ? "offer" : "offers"}, ${talking} still talking`
      : `${done} of ${total} ${PROGRESS[pipeline]}`;
  const go = (href: string) => {
    closeEverything();
    router.push(href);
  };
  const another = PIPELINE_KEYS.find((key) => key !== pipeline) ?? "find";
  return (
    <>
      <button
        type="button"
        className="swc"
        ref={anchor}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => togglePopover("switch")}
      >
        <span className="swt">
          <i>
            <Icon name={info.icon} size={17} />
          </i>
          <span>
            <small>Pipeline</small>
            <b>{info.name}</b>
          </span>
          <Icon name="down" size={15} />
        </span>
        <span className="swg">
          <span className="sgs">
            {Array.from({ length: total }, (_, index) => (
              <i key={index} className={saved && index < done && !startsNow ? "on" : ""} />
            ))}
          </span>
          <small>{saved ? progress : <Bone width={96} />}</small>
        </span>
      </button>
      <Popover id="switch" anchor={anchor} className="wide sws" label="Switch pipeline">
        <small className="pmh">Switch pipeline</small>
        {PIPELINE_KEYS.map((key) => {
          const current = key === pipeline;
          return (
            <button
              key={key}
              type="button"
              className={current ? "on" : ""}
              onClick={() => go(pageHref(key, "home"))}
            >
              <i className={`ico ${current ? "bl" : ""}`}>
                <Icon name={INFO[key].icon} size={17} />
              </i>
              <span>
                <b>{INFO[key].name}</b>
                <small>{DATA[key].goal.name}</small>
              </span>
              {current ? <Icon name="check" size={16} /> : <SwitchWaiting pipeline={key} />}
            </button>
          );
        })}
        <div className="pmf">
          <Button
            small
            icon="plus"
            onClick={() => go(`${setupHref("say", "second")}&pipeline=${another}`)}
          >
            Start another pipeline
          </Button>
          <small>Takes one question</small>
        </div>
      </Popover>
    </>
  );
}
