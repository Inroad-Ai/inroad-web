"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { leaveOut } from "@/lib/ledger/list-actions";
import { itemsWord } from "@/lib/ledger/list-facts";
import { optionsOf } from "@/lib/ledger/list-filter";
import { readMore } from "@/lib/ledger/list-more";
import { leavers, refineCopy, refineGroups } from "@/lib/ledger/list-refine";
import type { RefineChoice } from "@/lib/ledger/list-refine";
import { startSearch } from "@/lib/ledger/list-search";
import { pageHref } from "@/lib/ledger/routes";
import { closePanel, showToast } from "@/lib/ledger/ui-store";

import { SayButton } from "../daily/SayButton";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";

/** Makes the list narrower and, with words, looks for more. Shows what leaves before it does. */
export function RefinePanel() {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const router = useRouter();
  const copy = refineCopy(pipeline);
  const [choice, setChoice] = useState<RefineChoice>({});
  const [typed, setTyped] = useState("");
  const out = leavers(pipeline, items, choice);
  const stay = items.length - out.length;

  const apply = () => {
    closePanel();
    if (out.length) {
      const undo = leaveOut(pipeline, out, copy.title);
      showToast(`${out.length} ${itemsWord(pipeline, out.length)} left your list`, undo);
    }
    if (typed.trim()) {
      startSearch(pipeline, readMore(pipeline, [], typed));
      router.push(pageHref(pipeline, "list"));
    }
  };

  return (
    <SidePanel
      title={copy.title}
      footer={
        <>
          <Button look="primary" onClick={apply} disabled={!out.length && !typed.trim()}>
            Use this
          </Button>
          <Button look="quiet" onClick={closePanel}>
            Cancel
          </Button>
        </>
      }
    >
      {refineGroups(pipeline).map((group) => (
        <section key={group.id} aria-label={group.name}>
          <h3>{group.name}</h3>
          <div className="cks">
            {["", ...optionsOf(group, items).map((option) => option.name)].map((name) => {
              const on = (choice[group.id] ?? "") === name;
              return (
                <button
                  key={name || "any"}
                  type="button"
                  className={on ? "ck on" : "ck"}
                  aria-pressed={on}
                  onClick={() => setChoice({ ...choice, [group.id]: name })}
                >
                  {name || group.any}
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <h3>Or say it</h3>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          if (typed.trim()) apply();
        }}
      >
        <input
          type="text"
          aria-label="Say what to look for"
          placeholder={copy.example}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <SayButton sample={copy.said} onText={setTyped} />
      </form>
      <div className="pv">
        <b>Before you save</b>
        <p role="status">
          {out.length
            ? `${stay} of ${items.length} stay. ${out.length} ${out.length === 1 ? "leaves" : "leave"} the list.`
            : `All ${items.length} stay.`}
          {typed.trim() ? " Then we look for new ones that fit your words." : ""}
        </p>
      </div>
    </SidePanel>
  );
}
