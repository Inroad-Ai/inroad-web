"use client";

import { useRouter } from "next/navigation";

import { taskId } from "@/lib/ledger/own-work";
import { pageHref } from "@/lib/ledger/routes";
import { saveTask } from "@/lib/ledger/task-plans";
import type { BoardCard, PageKey, Task } from "@/lib/ledger/types";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { moveTo, threadOfCard } from "@/lib/ledger/work-keep";
import { ANSWER, REMINDER, THANKS } from "@/lib/ledger/work-letters";
import { letterState } from "@/lib/ledger/work-links";
import { MAIN_CALL, callFor } from "@/lib/ledger/work-prep";
import { callTold } from "@/lib/ledger/work-settled";
import { MAIN } from "@/lib/ledger/work-threads";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

export interface CardStep {
  label: string;
  run: () => void;
}

const isAbout = (task: Pick<Task, "title" | "about">, name: string) =>
  task.about === name || task.title.includes(name.split(" ")[0] ?? name);

/** What the button on a card does, from where the card is now. */
export function useCardStep(card: BoardCard, columnId: string): CardStep | null {
  const { pipeline } = usePipeline();
  const work = useWork();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const go = (page: PageKey, about = "") =>
    router.push(`${pageHref(pipeline, page)}${about ? `?about=${encodeURIComponent(about)}` : ""}`);
  const item = work.items.find((entry) => entry.name === card.name);
  const letter = (label: string, id: string): CardStep | null => {
    const state = letterState(work, id);
    if (state === "sent") return null;
    return { label: state === "planned" ? "Open the message" : label, run: () => openMessage(id) };
  };

  if (card.action.kind === "say") {
    const task = work.tasks.find((entry) => !entry.done && isAbout(entry, card.name));
    const title = `Write to ${card.name} again`;
    return {
      label: task ? `Set for ${task.due}` : "Set a date",
      run: () => {
        if (!task) saveTask(pipeline, { title, due: "Next week", byInRoad: false });
        openPanel("task", task?.id ?? taskId(title));
      },
    };
  }
  const last = work.board.at(-1)?.id === columnId;
  if (card.action.kind !== "page") {
    return last && item ? letter("Write a thank you", `${THANKS}${item.id}`) : null;
  }
  const { page } = card.action;
  switch (page) {
    case "write":
      return columnId === work.board[1]?.id
        ? letter(card.label, `${REMINDER}${card.id}`)
        : { label: card.label, run: () => openMessage(card.id) };
    case "reply": {
      const thread = threadOfCard(pipeline, card);
      if (thread === MAIN)
        return { label: work.replySent ? "See your answer" : card.label, run: () => go("reply") };
      if (thread) return { label: card.label, run: () => go("reply", thread) };
      if (item) return letter("Write an answer", `${ANSWER}${item.id}`);
      return {
        label: "Keep it",
        run: () =>
          showToast(`${card.name} is in your brief`, moveTo(pipeline, card, "in-your-brief")),
      };
    }
    case "prep": {
      const call = callFor(pipeline, work.items, item?.id ?? "");
      return {
        label: callTold(work, card.name) ? "See how it went" : card.label,
        run: () => go("prep", !call || call.id === MAIN_CALL ? "" : call.id),
      };
    }
    default:
      return { label: card.label, run: () => go(page) };
  }
}
