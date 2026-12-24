"use client";

import { useCallback } from "react";

import { useRouter } from "next/navigation";

import type { ChatAction } from "@/lib/ledger/chat-types";
import { setWatching } from "@/lib/ledger/list-actions";
import { addNote } from "@/lib/ledger/own-brief";
import { HANA_INTRODUCTION } from "@/lib/ledger/own-drafts";
import { copyText, downloadText } from "@/lib/ledger/own-files";
import { listHref, messageHref } from "@/lib/ledger/own-links";
import { addDraft, addTask, taskId } from "@/lib/ledger/own-work";
import { pageHref } from "@/lib/ledger/routes";
import { closeEverything, openOverlay, openPanel, showToast } from "@/lib/ledger/ui-store";
import { workStore } from "@/lib/ledger/work";
import { THANKS, ensureLetter, writeFirst } from "@/lib/ledger/work-letters";

import { usePipeline } from "../shell/PipelineContext";

/** Does what a button under an answer says. `ask` puts a new question in the chat. */
export function useChatAction(ask: (question: string) => void) {
  const router = useRouter();
  const { pipeline } = usePipeline();
  return useCallback(
    async (action: ChatAction) => {
      const go = (href: string) => {
        closeEverything();
        router.push(href);
      };
      const openMessage = (id: string) => {
        ensureLetter(pipeline, id);
        go(messageHref(pipeline, id));
      };
      const { items, messages } = workStore(pipeline).get();
      switch (action.kind) {
        case "page":
          return go(pageHref(pipeline, action.page));
        case "find":
          return go(listHref(pipeline, action.word));
        case "message":
          return openMessage(action.id);
        case "item": {
          const item = items.find((entry) => entry.name === action.name);
          if (item) openPanel("item", String(item.index));
          return;
        }
        case "write": {
          const ids = action.names.flatMap((name) => {
            const written = messages.find(
              (entry) => entry.about === name && entry.status === "waiting",
            );
            if (written && action.why !== "Thank you") return written.id;
            const item = items.find((entry) => entry.name === name);
            if (!item) return [];
            return action.why === "Thank you" ? `${THANKS}${item.id}` : writeFirst(pipeline, item);
          });
          if (ids[0]) openMessage(ids[0]);
          return;
        }
        case "introduce":
          addDraft("meet", HANA_INTRODUCTION);
          return go(messageHref("meet", HANA_INTRODUCTION.id));
        case "tasks": {
          const undo = action.tasks.map((task) => addTask(pipeline, task));
          showToast(undo.length === 1 ? "Added to your tasks" : `Added ${undo.length} tasks`, () =>
            undo[0]?.(),
          );
          return;
        }
        case "brief":
          showToast(
            "Added to your brief",
            addNote({
              id: taskId(action.text).slice(0, 60),
              text: action.text,
              source: "Your chat",
            }),
          );
          return;
        case "watch":
          showToast(
            `You watch ${action.name} now`,
            setWatching(
              pipeline,
              items.filter((item) => item.name === action.name),
              true,
            ),
          );
          return;
        case "file":
          downloadText(action.name, action.text);
          showToast(`Saved ${action.name} on this computer`);
          return;
        case "copy":
          showToast(
            (await copyText(action.text))
              ? "Copied"
              : "The browser did not let us copy. Select it.",
          );
          return;
        case "panel":
          openPanel(action.panel);
          return;
        case "voice":
          openOverlay("voice");
          return;
        case "ask":
          ask(action.question);
      }
    },
    [ask, pipeline, router],
  );
}
