"use client";

import { DONE_TITLE } from "@/lib/ledger/work-done";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

/** Who said yes, and the five days that led to it. */
export function DoneTop() {
  const { pipeline, info, data } = usePipeline();
  const { title, text, steps } = data.done;
  return (
    <section className="win">
      <div className="wl">
        {pipeline === "map" ? (
          <span className="ico xl dsg">
            <Icon name={info.icon} size={32} />
          </span>
        ) : (
          <ItemMark name={DONE_TITLE[pipeline]} size={56} />
        )}
        <div>
          <h2 className="big">{title}</h2>
          <p className="ld">{text}</p>
        </div>
      </div>
      <ol className="stp">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={pipeline === "meet" && index === steps.length - 1 ? "nx1" : undefined}
          >
            <i />
            <small>{step.when}</small>
            <b>{step.title}</b>
            <span>{step.detail}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
