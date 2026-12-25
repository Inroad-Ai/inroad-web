"use client";

import { useState } from "react";

import { blockedBy } from "@/lib/ledger/rules-preview";
import type { Rules } from "@/lib/ledger/rules-preview";
import { setDraft } from "@/lib/ledger/rules-store";
import { showToast } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

export function RuleLeaveOut({ rules }: { rules: Rules }) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const stays = items.filter(
    (item) => rules.letIn.includes(item.name) && blockedBy(rules.never, item.name),
  );
  const [typing, setTyping] = useState(false);
  const allow = (name: string) =>
    showToast(
      `${name} can show up again when you save`,
      setDraft(pipeline, { never: rules.never.filter((entry) => entry !== name) }),
    );
  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("never");
    const name = typeof typed === "string" ? typed.trim() : "";
    if (!name) return;
    if (!rules.never.some((entry) => entry.toLowerCase() === name.toLowerCase())) {
      setDraft(pipeline, { never: [...rules.never, name] });
    }
    setTyping(false);
  };
  return (
    <Section title="Always leave out">
      <div className="cks">
        {rules.never.map((name) => (
          <span key={name} className="ck on">
            {name}
            <button type="button" aria-label={`Allow ${name}`} onClick={() => allow(name)}>
              <Icon name="x" size={13} />
            </button>
          </span>
        ))}
        {typing ? null : (
          <button type="button" className="ck" onClick={() => setTyping(true)}>
            <Icon name="plus" size={14} />
            Leave out something else
          </button>
        )}
      </div>
      {stays.length ? (
        <p className="fn rlst">
          Still on your list, because you let it in: {stays.map((item) => item.name).join(", ")}
        </p>
      ) : null}
      {typing ? (
        <form className="ask" onSubmit={add}>
          <input
            name="never"
            type="text"
            autoFocus
            autoComplete="off"
            aria-label="What do we leave out?"
            placeholder="For example: hotels"
            onKeyDown={(event) => {
              if (event.key === "Escape") setTyping(false);
            }}
          />
          <Button small onClick={() => setTyping(false)}>
            Cancel
          </Button>
          <Button small look="primary" type="submit">
            Leave it out
          </Button>
        </form>
      ) : null}
    </Section>
  );
}
