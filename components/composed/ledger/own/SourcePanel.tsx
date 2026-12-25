"use client";

import { useState } from "react";

import { usePathname } from "next/navigation";

import { sourcesFor } from "@/lib/ledger/own-sources";
import { addTask } from "@/lib/ledger/own-work";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { changeWork, log } from "@/lib/ledger/work";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const FORM = "source-wrong";

/** Where a fact comes from: the pages, the words we used, and a way to say it is wrong. */
export function SourcePanel({ arg }: LayerProps) {
  const { pipeline } = usePipeline();
  const page = usePathname().split("/").at(-1) ?? "";
  const shown = useShownTime();
  const sources = sourcesFor(pipeline, page, arg).map((source) => ({
    ...source,
    when: shown(source.when),
  }));
  const [open, setOpen] = useState(arg && sources.length === 1 ? (sources[0]?.name ?? "") : "");
  const [wrong, setWrong] = useState(false);
  const report = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("wrong");
    const text = typeof typed === "string" && typed.trim() ? typed.trim() : "No details given";
    const name = open || sources[0]?.name || "a page";
    const undoLog = changeWork(pipeline, (work) =>
      log(work, `You said something is wrong: ${name}`, text),
    );
    const undoTask = addTask(pipeline, {
      title: `See what we found on ${name}`,
      about: text,
      due: "Tomorrow",
      label: "See it",
      action: { kind: "panel", panel: "src" },
    });
    closePanel();
    showToast("Thank you. We check the page again and tell you tomorrow", () => {
      undoTask();
      undoLog();
    });
  };
  return (
    <SidePanel
      title="Where this comes from"
      footer={
        wrong ? (
          <>
            <Button look="primary" type="submit" form={FORM}>
              Check this page again
            </Button>
            <Button onClick={() => setWrong(false)}>Go back</Button>
          </>
        ) : (
          <Button icon="alert" onClick={() => setWrong(true)}>
            This is not true
          </Button>
        )
      }
    >
      <ul className="wr nw">
        {sources.map((source) => {
          const shown = open === source.name;
          return (
            <li key={source.name}>
              <Icon name="link" size={15} />
              <span>
                <button
                  type="button"
                  className="lk"
                  aria-expanded={shown}
                  onClick={() => setOpen(shown ? "" : source.name)}
                >
                  {source.name}
                </button>
                <small>{source.when}</small>
                {shown ? (
                  <blockquote className="cpy">
                    {source.before}
                    <mark>{source.mark}</mark>
                    {source.after}
                    <small>This is the copy we saved when we read it.</small>
                  </blockquote>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
      {wrong ? (
        <form id={FORM} className="opf" onSubmit={report}>
          <label htmlFor="wrong-text">What is not true?</label>
          <textarea
            id="wrong-text"
            name="wrong"
            rows={3}
            autoFocus
            placeholder="For example: this person left last year"
          />
        </form>
      ) : (
        <div className="pv">
          <b>Something wrong?</b>
          <p>Tell us. We check the page again and fix every place that used it.</p>
        </div>
      )}
    </SidePanel>
  );
}
