"use client";

import { INFO } from "@/lib/ledger/data";
import { isExample } from "@/lib/ledger/setup-facts";
import { hasRun } from "@/lib/ledger/setup-run";
import { setupStore } from "@/lib/ledger/setup-store";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import type { SetupPageProps } from "../page-props";
import { SetupBar } from "../SetupBar";
import { SetupFrame } from "../SetupFrame";

import { FirstNotice } from "./FirstNotice";
import { JoinLine } from "./JoinLine";
import { Letter } from "./Letter";
import { NoDraft } from "./NoDraft";
import { ProofCards } from "./ProofCards";
import { Refine } from "./Refine";
import { useFirst } from "./use-first";

export function FirstMessage({ pipeline: asked, state }: SetupPageProps) {
  const setup = useStore(setupStore);
  const pipeline = asked ?? setup.current ?? "find";
  const first = useFirst(pipeline, state);
  const { draft, text, status, rows, next, run } = first;
  const { draftWord, unit, unitOne } = INFO[pipeline];
  const sent = status === "sent";
  const example = isExample(pipeline, run);
  return (
    <SetupFrame pipeline={pipeline}>
      <SetupBar step="first" pipeline={pipeline} state={state} reached={2} />
      <main className="fs">
        {first.nothing || !draft || !text ? (
          <NoDraft key={first.row} first={first} />
        ) : (
          <>
            <div className="lh">
              <div>
                <h1>
                  {sent
                    ? `Your ${first.place === 1 ? "first " : ""}${draftWord} is on its way`
                    : `Your ${first.place === 1 ? "first " : ""}${draftWord}, already written`}
                </h1>
                <p className="ld">
                  {!sent
                    ? "Every line shows what it is based on. Tap a line to see it. You decide if it goes."
                    : next === null
                      ? "That was the last one for now."
                      : "Open the next one when you are ready."}
                </p>
                {example ? null : (
                  <p className="fn exn">
                    This preview does not search yet, so this {draftWord} is an example. Change it
                    as you like.
                  </p>
                )}
              </div>
              <span className="gx" />
              <span className="mu">
                {rows.includes(first.row)
                  ? `${unitOne.charAt(0).toUpperCase()}${unitOne.slice(1)} ${first.place} of ${rows.length}`
                  : ""}
              </span>
              {sent ? null : (
                <Button onClick={() => openPanel("nofit", String(first.row))}>Not a fit</Button>
              )}
              {next === null ? null : (
                <Button icon="right" onClick={() => first.openAt(next)}>
                  Next {unitOne}
                </Button>
              )}
            </div>
            <FirstNotice first={first} draft={draft} />
            <div className="fg">
              <ProofCards draft={draft} active={first.active} onPick={first.setActive} />
              <JoinLine
                active={first.active}
                text={`${first.editing}${text.lines.map((entry) => entry.text).join()}`}
              />
              <div className="mc" key={first.id}>
                <Letter first={first} draft={draft} text={text} />
                {sent || first.editing ? null : <Refine first={first} text={text} />}
              </div>
            </div>
          </>
        )}
      </main>
      <footer className="bt">
        <span className="f1">
          <Icon name="check" size={18} />
          <b>
            {hasRun(run) ? rows.length : INFO[pipeline].rows.length}{" "}
            {rows.length === 1 ? unitOne : unit} found.
          </b>
          <span className="mu">
            {pipeline === "map"
              ? "The map, the list and this question are saved."
              : `More ${draftWord}s are written when you open them.`}
          </span>
        </span>
        <span className="gx" />
        <Button onClick={first.goHome}>Open my pipeline</Button>
      </footer>
    </SetupFrame>
  );
}
