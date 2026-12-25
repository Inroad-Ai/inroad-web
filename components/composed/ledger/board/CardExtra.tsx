"use client";

import type { BoardCard } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";
import { threadOfCard } from "@/lib/ledger/work-keep";
import { NO_NOTES, callFor, prepStores, todosOf } from "@/lib/ledger/work-prep";
import { callTold } from "@/lib/ledger/work-settled";
import { MAIN } from "@/lib/ledger/work-threads";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";

const CALLS = ["call-booked", "interview"];

/** The line under a card's name. Cards that need you say more. */
export function CardExtra({ card, columnId }: { card: BoardCard; columnId: string }) {
  const { pipeline, data } = usePipeline();
  const work = useWork();
  const saved = useStore(prepStores.of(pipeline));

  if (CALLS.includes(columnId) && !callTold(work, card.name)) {
    const item = work.items.find((entry) => entry.name === card.name);
    const call = item ? callFor(pipeline, work.items, item.id) : null;
    if (call) {
      const notes = saved[call.id] ?? NO_NOTES;
      const todos = todosOf(call.prep, notes);
      const ready = todos.filter((todo) => todo.done).length;
      return (
        <>
          <ul className="bt0">
            <li>
              <Icon name="cal" size={14} />
              {(notes.when || call.prep.when || "No time yet").replace("January", "Jan")}
            </li>
            <li>
              <Icon name="task" size={14} />
              {ready} of {todos.length} things ready
            </li>
          </ul>
          <p className="bg0">
            <small>Your aim</small>
            {notes.aim || call.prep.goal}
          </p>
        </>
      );
    }
  }
  if (card.action.kind === "page" && card.action.page === "done") {
    return (
      <>
        <p>{card.sub}</p>
        <ol className="bst">
          {data.done.steps.map((step) => (
            <li key={step.title}>
              <small>{step.when}</small>
              {step.title}
            </li>
          ))}
        </ol>
      </>
    );
  }
  const isMain = columnId === "answered" && threadOfCard(pipeline, card) === MAIN;
  if (!isMain || pipeline === "map") return <p>{card.sub}</p>;
  const said = data.thread.messages.at(-1)?.text ?? "";
  return (
    <>
      <p>{card.sub}</p>
      <blockquote className="bq">{said.split(/(?<=[.?])\s/)[0]}</blockquote>
    </>
  );
}
