"use client";

import type { Rules } from "@/lib/ledger/rules-preview";
import { blockedBy, inList, lastName, missedOnes } from "@/lib/ledger/rules-preview";
import { rulesStores, setDraft } from "@/lib/ledger/rules-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";
import { Section } from "../ui/Section";

const KEEP_OUT = /out$/;
const LATER = /June/;
const OWN = {
  in: "You let it in",
  out: "You keep it out",
  later: "We ask you again in June",
};
const without = (list: string[], name: string) => list.filter((entry) => entry !== name);

export function RuleMissed({ rules }: { rules: Rules }) {
  const { pipeline, data, extras } = usePipeline();
  const { later } = useStore(rulesStores.of(pipeline));
  const missed = missedOnes(pipeline);

  const stateOf = (name: string) => {
    if (rules.letIn.includes(name)) return OWN.in;
    if (rules.keptOut.includes(name)) return OWN.out;
    if (later.includes(name)) return OWN.later;
    const found = missed.find((entry) => entry.name === name);
    if (!found) return "";
    if (inList(found, rules)) return "In, with these rules";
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
    <Section title={pipeline === "map" ? "What we do not count" : "Just missed your list"}>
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
                <small>{now || call.why}</small>
              </div>
              {mine ? (
                <Button small onClick={() => clear(call.name)}>
                  Take it back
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
