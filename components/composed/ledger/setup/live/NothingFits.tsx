"use client";

import { patchRun } from "@/lib/ledger/setup-run";
import { applyChange, changesFor, closest } from "@/lib/ledger/setup-view";
import { note } from "@/lib/ledger/setup-send";
import { showToast } from "@/lib/ledger/ui-store";

import { Button } from "../../ui/Button";
import { CompanyMark } from "../../ui/CompanyMark";
import { Face } from "../../ui/Face";

import type { Live } from "./use-live";

/** Nothing fits: each way on says what it adds before it is pressed. */
export function NothingFits({ live }: { live: Live }) {
  const { pipeline, run, act, patch } = live;
  const near = closest(pipeline, run);
  const watch = () =>
    act(() => {
      patchRun(pipeline, { tellMe: true });
      note(pipeline, "You asked us to keep looking", "We tell you when a result fits all of it");
    });
  return (
    <div className="f2">
      <section className="bxs qf">
        <h2>Pick one change. You see the effect first</h2>
        <div className="opt">
          {changesFor(pipeline, run).map((change) => (
            <button
              key={change.name}
              type="button"
              onClick={() => patch(applyChange(pipeline, run, change))}
            >
              <b>{change.name}</b>
              <span>{change.text}</span>
            </button>
          ))}
        </div>
        <div className="rw">
          {run.tellMe ? (
            <p className="fn" role="status">
              We look every day and tell you when one shows up.{" "}
              <button
                type="button"
                className="lk"
                onClick={() => patchRun(pipeline, { tellMe: false })}
              >
                Stop looking
              </button>
            </p>
          ) : (
            <Button onClick={watch}>Tell me when one shows up</Button>
          )}
          <Button look="quiet" onClick={live.changeRequest}>
            Change my request
          </Button>
        </div>
      </section>
      {near.length ? (
        <section className="bxs">
          <h2>Closest ones we left out</h2>
          <ul className="exr">
            {near.map(({ row, name, why }) => (
              <li key={row}>
                {pipeline === "meet" ? (
                  <Face name={name} size={26} />
                ) : (
                  <CompanyMark index={row} size={26} />
                )}
                <div>
                  <b>{name}</b>
                  <small>{why}</small>
                </div>
                <Button
                  aria-label={`Keep ${name}`}
                  onClick={() =>
                    act(() => {
                      const undo = patchRun(pipeline, { kept: [...run.kept, row] });
                      live.goOn();
                      showToast(`${name} is kept. We write to them too`, undo);
                    })
                  }
                >
                  Keep
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
