"use client";

import { INFO } from "@/lib/ledger/data";
import { END, patchRun, SEARCH_AT } from "@/lib/ledger/setup-run";
import { applyChange, fewText, HALTED } from "@/lib/ledger/setup-view";
import type { PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";

import { Bone } from "../../ui/Bone";
import { Button } from "../../ui/Button";
import { Notice } from "../../ui/Notice";

import { ResultCells } from "./ResultCells";
import type { Live } from "./use-live";

/** Every row is in before the step that counts them is done. */
const ROW_EVERY = 0.39;
const HEADS: Record<PipelineKey, [string, string]> = {
  find: ["Companies", "Change who we look for"],
  job: ["Jobs", "Change which jobs we look for"],
  meet: ["People", "Change who we look for"],
  map: ["Companies", "Change what we compare"],
};

export function LiveTable({ live }: { live: Live }) {
  const { pipeline, run, rows, kind, at, working } = live;
  const info = INFO[pipeline];
  const [title, change] = HEADS[pipeline];
  const start = pipeline === "map" ? 5.4 : SEARCH_AT;
  const shown = kind === "slow" ? [] : rows.filter((_, index) => at >= start + index * ROW_EVERY);
  const halted = HALTED.includes(kind);
  if (!shown.length && halted)
    return (
      <section className="bxs">
        <h2>{title}</h2>
        <p className="fn">Nothing found yet. The first ones show here when the work goes on.</p>
      </section>
    );
  if (!shown.length)
    return (
      <section className="bxs">
        <h2>{title}</h2>
        <div className="gh" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <div className="ghr" key={index}>
              <Bone className="c" />
              <Bone width={`${22 + index * 4}%`} />
              <Bone width={`${34 - index * 5}%`} />
              <Bone width="9%" />
            </div>
          ))}
        </div>
        <p className="fn">
          {kind === "slow"
            ? "The first ones show here as soon as we have them."
            : "They show here one by one."}
        </p>
      </section>
    );
  const few = kind === "few" ? fewText(pipeline, run) : null;
  const more = few?.change;
  return (
    <section className="bxs tbx">
      <div className="th0">
        <h2>
          {shown.length} {shown.length === 1 ? info.unitOne : info.unit}
          {working ? " so far" : ""}
        </h2>
        <span className="gx" />
        <Button icon="filter" onClick={() => live.act(() => openPanel("refine"))}>
          {change}
        </Button>
      </div>
      <div className="tw">
        <table className={`t c${info.columns.length} ${pipeline}`}>
          <thead>
            <tr>
              {info.columns.map((name) => (
                <th key={name}>{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, index) => (
              <tr
                key={row}
                data-a="row"
                onClick={() => live.act(() => openPanel("row", String(row)))}
              >
                <ResultCells
                  pipeline={pipeline}
                  run={run}
                  row={row}
                  halted={halted}
                  since={at >= END ? END : at - start - index * ROW_EVERY}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {few ? (
        <Notice
          tone="no"
          icon="info"
          title={few.title}
          actions={
            <>
              {more ? (
                <Button onClick={() => live.patch(applyChange(pipeline, run, more))}>
                  {more.name}
                </Button>
              ) : null}
              <Button
                look="quiet"
                onClick={() => live.act(() => patchRun(pipeline, { enough: true }))}
              >
                {rows.length === 1 ? "Keep this one" : `Keep these ${rows.length}`}
              </Button>
            </>
          }
        >
          {few.text}
        </Notice>
      ) : null}
    </section>
  );
}
