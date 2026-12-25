"use client";

import { matchNever } from "@/lib/ledger/facts-link";
import { applyRules, rulesStores } from "@/lib/ledger/rules-store";
import type { RulesVersion } from "@/lib/ledger/rules-store";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { momentNow } from "@/lib/ledger/shown-time";

import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

/** Every set of rules used so far. Any of them can be used again. */
export function RuleVersions() {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const shown = useShownTime();
  const { versions } = useStore(rulesStores.of(pipeline));
  const again = (version: RulesVersion) => {
    const undoRules = applyRules(pipeline, version.rules, items, momentNow());
    const undoFacts = matchNever(pipeline);
    showToast(`Rules from ${shown(version.when)} are back in use`, () => {
      undoFacts();
      undoRules();
    });
  };
  return (
    <Section title="Your rules over time">
      <ul className="ny2 pl0">
        {versions.map((version, index) => (
          <li key={version.id}>
            <i className={`ico ${index === 0 ? "bl" : ""}`}>
              <Icon name={index === 0 ? "check" : "clock"} size={15} />
            </i>
            <div>
              <b>{version.text}</b>
              <small>
                {index === 0 ? `In use since ${shown(version.when)}` : shown(version.when)}
              </small>
            </div>
            {index === 0 ? null : (
              <Button small onClick={() => again(version)}>
                Use this one again
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
