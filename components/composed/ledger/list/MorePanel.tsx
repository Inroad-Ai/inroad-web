"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { MORE, readMore } from "@/lib/ledger/list-more";
import { startSearch } from "@/lib/ledger/list-search";
import { pageHref } from "@/lib/ledger/routes";
import { closePanel } from "@/lib/ledger/ui-store";

import { SayButton } from "../daily/SayButton";
import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

import { AddByName } from "./AddByName";

/**
 * Asks for more of the same. The search then runs in the list, where the new ones appear.
 * With `arg` "add" the cursor starts in the box for a name the person already knows.
 */
export function MorePanel({ arg }: LayerProps) {
  const { pipeline, data } = usePipeline();
  const router = useRouter();
  const copy = MORE[pipeline];
  const [picked, setPicked] = useState(() => copy.groups.map((group) => group.options[0] ?? ""));
  const [typed, setTyped] = useState("");
  const query = readMore(pipeline, picked, typed);
  const asked = [...query.choices, query.place];

  const find = () => {
    startSearch(pipeline, query);
    closePanel();
    router.push(pageHref(pipeline, "list"));
  };

  return (
    <SidePanel
      title={data.verbs.more}
      footer={
        <>
          <Button look="primary" icon="search" onClick={find}>
            {copy.find}
          </Button>
          <Button look="quiet" onClick={closePanel}>
            Cancel
          </Button>
        </>
      }
    >
      {copy.groups.map((group, index) => (
        <section key={group.name} aria-label={group.name}>
          <h3>{group.name}</h3>
          <div className="cks">
            {group.options.map((option) => (
              <button
                key={option}
                type="button"
                className={asked.includes(option) ? "ck on" : "ck"}
                aria-pressed={asked.includes(option)}
                onClick={() => {
                  setTyped("");
                  setPicked(picked.map((entry, at) => (at === index ? option : entry)));
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      ))}
      <h3>Or say it</h3>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          find();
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
        <b>What you get</b>
        <p>{copy.get}</p>
      </div>
      <AddByName title={data.verbs.add} label={copy.nameLabel} first={arg === "add"} />
    </SidePanel>
  );
}
