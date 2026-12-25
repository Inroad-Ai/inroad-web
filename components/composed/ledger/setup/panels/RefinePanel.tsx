"use client";

import { useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { FILTERS, WHERE_FACT, wordsUnknown } from "@/lib/ledger/setup-rows";
import { changeAndSearch, factValue, resultRows, runs } from "@/lib/ledger/setup-run";
import type { Run } from "@/lib/ledger/setup-run";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { SidePanel } from "../../overlays/SidePanel";
import { Button } from "../../ui/Button";
import { SpeakField } from "../SpeakField";

import { ChoiceRow } from "./ChoiceRow";
import { useSetupScreen } from "./use-setup-screen";

const HINT = {
  find: "For example: only teams that use Zendesk",
  job: "For example: only product design",
  meet: "For example: only sensor data",
  map: "For example: only clinics",
} as const;

/** Changes who we look for, and shows what that does to the list before it is saved. */
export function RefinePanel() {
  const { pipeline } = useSetupScreen();
  const run = useStore(runs.of(pipeline));
  const filter = FILTERS[pipeline];
  const [any = ""] = filter.firstChoices;
  const now = factValue(pipeline, run, WHERE_FACT[pipeline]);
  const [first, setFirst] = useState(run.first || any);
  const [where, setWhere] = useState(now);
  const [words, setWords] = useState(run.words);

  const part: Partial<Run> = {
    first: first === any ? "" : first,
    words: words.trim(),
    ...(where === now ? {} : { facts: { ...run.facts, [WHERE_FACT[pipeline]]: where } }),
  };
  const before = resultRows(pipeline, run);
  const after = resultRows(pipeline, { ...run, ...part });
  const stay = before.filter((row) => after.includes(row)).length;
  const added = after.length - stay;
  const gone = before.length - stay;
  const unknown = words.trim() !== "" && wordsUnknown(pipeline, words);
  const changed = first !== (run.first || any) || where !== now || words.trim() !== run.words;
  const { unit } = INFO[pipeline];
  const use = () => {
    if (!changed) return closePanel();
    const undo = changeAndSearch(pipeline, part);
    closePanel();
    showToast(`We look again. ${after.length} ${unit} fit`, undo);
  };
  const places = filter.places.includes(now) ? filter.places : [now, ...filter.places];

  return (
    <SidePanel
      title={filter.title}
      footer={
        <>
          <Button look="primary" onClick={use}>
            Use this
          </Button>
          <Button look="quiet" onClick={closePanel}>
            Cancel
          </Button>
        </>
      }
    >
      <ChoiceRow
        title={filter.first}
        choices={filter.firstChoices}
        value={first}
        onPick={setFirst}
      />
      <ChoiceRow title={filter.second} choices={places} value={where} onPick={setWhere} />
      <h3>Or say it</h3>
      <SpeakField
        label="Say who to keep"
        placeholder={HINT[pipeline]}
        value={words}
        onChange={setWords}
        onSubmit={setWords}
        example={HINT[pipeline].replace("For example: ", "")}
        action={
          words ? (
            <Button look="quiet" onClick={() => setWords("")}>
              Clear
            </Button>
          ) : null
        }
      />
      <div className="pv" role="status">
        <b>Before you save</b>
        <p>
          {gone ? `${stay} of ${before.length} stay. ${gone} leave the list.` : `All ${stay} stay.`}
          {added ? ` ${added} more join.` : ""}
          {unknown ? " We found no page that says those words, so they change nothing yet." : ""}
          {after.length === 0 ? " Nothing is left with this choice." : ""}
        </p>
      </div>
    </SidePanel>
  );
}
