"use client";

import type { Rules } from "@/lib/ledger/rules-preview";
import { blockedBy, inList, lastName, missedOnes } from "@/lib/ledger/rules-preview";
import { rulesStores, setDraft } from "@/lib/ledger/rules-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";
import { Section } from "../ui/Section";

const KEEP_OUT = /out$/;
const LATER = /June/;
const OWN = {
  in: "You let it in",
  counted: "Counted with these rules",
  out: "You keep it out",
  later: "We ask you again in June",
};
const without = (list: string[], name: string) => list.filter((entry) => entry !== name);

export function RuleMissed({ rules }: { rules: Rules }) {
  const { pipeline, data, extras } = usePipeline();
  const { later } = useStore(rulesStores.of(pipeline));
  const { own } = useFirstDay();
  const missed = missedOnes(pipeline);

  const stateOf = (name: string) => {
    if (rules.letIn.includes(name)) return pipeline === "map" ? OWN.counted : OWN.in;
    if (rules.keptOut.includes(name)) return OWN.out;
    if (later.includes(name)) return OWN.later;
    const found = missed.find((entry) => entry.name === name);
    if (!found) return "";
    if (inList(found, rules)) return pipeline === "map" ? OWN.counted : "In, with these rules";
    const wasLeftOut = blockedBy(data.rules.never, found.text);
    return wasLeftOut && !blockedBy(rules.never, found.text)
      ? "You allow it now, but it shows few signs that fit"
      : "";
  };
  const clear = (name: string) => {
    setDraft(pipeline, {
      letIn: without(rules.letIn, name),
      keptOut: without(rules.keptOut, name),
    });
    rulesStores.change(pipeline, (state) => ({ ...state, later: without(state.later, name) }));
  };
  /** In the market one button turns counting on and off, whatever made a part count. */
  const leaveOut = (name: string) => {
    const letIn = without(rules.letIn, name);
    const found = missed.find((entry) => entry.name === name);
    const still = found !== undefined && inList(found, { ...rules, letIn });
    setDraft(pipeline, { letIn, ...(still ? { keptOut: [...rules.keptOut, name] } : {}) });
  };
  const choose = (name: string, button: string) => {
    if (LATER.test(button)) {
      const undo = rulesStores.change(pipeline, (state) => ({
        ...state,
        later: [...state.later, name],
      }));
      showToast(`We ask you about ${name} again in June`, undo);
    } else if (KEEP_OUT.test(button)) {
      setDraft(pipeline, { keptOut: [...rules.keptOut, name] });
    } else {
      setDraft(pipeline, { letIn: [...rules.letIn, name] });
    }
  };

  return (
    <Section
      title={pipeline === "map" ? "More you could count" : "Just missed your list"}
      side={own ? <Chip tone="no">Example</Chip> : null}
    >
      <ul className="ny2 pl0">
        {extras.closeCalls.map((call) => {
          const now = stateOf(call.name);
          const mine = Object.values(OWN).includes(now);
          return (
            <li key={call.name}>
              {pipeline === "map" ? (
                <i className="ico">
                  <Icon name="grid" size={15} />
                </i>
              ) : (
                <ItemMark name={lastName(call.name)} size={30} />
              )}
              <div>
                <b>{call.name}</b>
                <small>{now || (pipeline === "map" ? `Not counted. ${call.why}` : call.why)}</small>
              </div>
              {mine ? (
                <Button
                  small
                  onClick={() => (now === OWN.counted ? leaveOut(call.name) : clear(call.name))}
                >
                  {now === OWN.counted ? "Leave out" : "Take it back"}
                </Button>
              ) : now.startsWith("In,") ? null : (
                <Button small onClick={() => choose(call.name, call.button)}>
                  {call.button}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
