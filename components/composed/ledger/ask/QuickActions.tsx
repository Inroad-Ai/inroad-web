"use client";

import { useState } from "react";

import { matchActions, quickActions } from "@/lib/ledger/actions-list";
import type { QuickAction } from "@/lib/ledger/actions-list";
import { changesStore } from "@/lib/ledger/own-changes";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

import { CommandBox } from "./CommandBox";
import { CommandRow } from "./CommandRow";
import { useRowKeys } from "./use-row-keys";
import { useRunAction } from "./use-run-action";

const KEYS = [
  { keys: ["Up", "Down"], does: "choose" },
  { keys: ["Enter"], does: "do it" },
  { keys: ["Esc"], does: "close" },
];

export function QuickActions() {
  const { pipeline } = usePipeline();
  const work = useWork();
  const changes = useStore(changesStore);
  const run = useRunAction();
  const [typed, setTyped] = useState("");
  const [phone] = useState(() => window.matchMedia("(max-width: 720px)").matches);

  const asked = typed.trim();
  const groups = asked
    ? matchActions(pipeline, work, changes, asked)
    : quickActions(pipeline, work, changes, phone);
  const other: QuickAction[] = asked
    ? [
        {
          name: `Ask InRoad: “${asked}”`,
          why: groups.length ? "" : "Nothing here has that name",
          icon: "chat",
          action: { kind: "ask", question: asked },
        },
      ]
    : [];
  const all = [...groups.flatMap((group) => group.actions), ...other];
  const { active, setActive, list, onKeyDown } = useRowKeys(
    all.length,
    (index) => {
      const picked = all[index];
      if (picked) run(picked.action);
    },
    asked,
  );
  const row = (entry: QuickAction) => {
    const index = all.indexOf(entry);
    return (
      <CommandRow
        key={entry.name}
        id={`cmd-${index}`}
        name={entry.name}
        why={entry.why}
        icon={entry.icon}
        blue={entry.action.kind === "ask" && index === all.length - 1}
        typed={groups.length ? asked : ""}
        on={index === active}
        onPick={() => run(entry.action)}
        onPoint={() => setActive(index)}
      />
    );
  };
  return (
    <CommandBox
      name="Quick actions"
      icon="bolt"
      placeholder="What do you want to do?"
      value={typed}
      onChange={setTyped}
      onKeyDown={onKeyDown}
      active={`cmd-${active}`}
      list={list}
      keys={KEYS}
    >
      {groups.map((group) => (
        <div role="group" aria-label={group.title} key={group.title}>
          <h3>{group.title}</h3>
          {group.actions.map(row)}
        </div>
      ))}
      {other.map(row)}
    </CommandBox>
  );
}
