"use client";

import { useState } from "react";

import { INFO, STATES } from "@/lib/ledger/data";
import { resultCells } from "@/lib/ledger/setup-own-facts";
import { rowDraft } from "@/lib/ledger/setup-letters";
import { takeOut } from "@/lib/ledger/setup-leave-out";
import { END, patchRun, progressAt, runs } from "@/lib/ledger/setup-run";
import { closePanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import type { LayerProps } from "../../overlays/OverlayHost";
import { SidePanel } from "../../overlays/SidePanel";
import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { useNow } from "../use-now";

import { useSetupScreen } from "./use-setup-screen";

/** Everything we know about one result, and the pages it came from. */
export function RowPanel({ arg = "0" }: LayerProps) {
  const { pipeline, go } = useSetupScreen();
  const run = useStore(runs.of(pipeline));
  const now = useNow(!run.halt, 500);
  const [open, setOpen] = useState("");
  const row = Number(arg);
  const { columns, draftWord } = INFO[pipeline];
  const cells = resultCells(pipeline, run, row);
  const proofs = rowDraft(pipeline, row)?.groups[0]?.proofs ?? [];
  const ready = now > 0 && progressAt(run, now) >= END;
  return (
    <SidePanel
      title={cells[0] ?? ""}
      footer={
        <>
          <Button
            look="primary"
            disabled={!ready}
            onClick={() => {
              patchRun(pipeline, { at: row });
              go("first");
            }}
          >
            {ready ? "Write to them" : `The ${draftWord} is being written`}
          </Button>
          <Button
            onClick={() => {
              takeOut(pipeline, row);
              closePanel();
            }}
          >
            Leave out
          </Button>
        </>
      }
    >
      {pipeline === "job" ? <p className="mu">{cells[1]}</p> : null}
      <dl className="fc pl">
        {columns.slice(1).map((name, index) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{cells[index + (pipeline === "job" ? 2 : 1)] || "Not found yet"}</dd>
          </div>
        ))}
      </dl>
      <h3>Where this came from</h3>
      <ul className="wr nw">
        {proofs.length
          ? proofs.map((proof) => (
              <li key={proof.id}>
                <Icon name="link" size={15} />
                <span>
                  <button
                    type="button"
                    className="lk"
                    aria-expanded={open === proof.id}
                    onClick={() => setOpen(open === proof.id ? "" : proof.id)}
                  >
                    {proof.source}
                  </button>
                  {open === proof.id ? <q>{proof.quote}</q> : <small>{proof.title}</small>}
                </span>
              </li>
            ))
          : STATES[pipeline].sources.map((source) => (
              <li key={source.name}>
                <Icon name="link" size={15} />
                <span>
                  {source.name}
                  <small>{source.when}</small>
                </span>
              </li>
            ))}
      </ul>
    </SidePanel>
  );
}
