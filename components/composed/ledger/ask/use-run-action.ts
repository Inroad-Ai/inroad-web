"use client";

import { useCallback } from "react";

import { useRouter } from "next/navigation";

import type { RunAction } from "@/lib/ledger/actions-run";
import { tourWanted } from "@/lib/ledger/actions-tour";
import { newChat, showChat } from "@/lib/ledger/chat";
import { leaveOut } from "@/lib/ledger/list-actions";
import { allChanges, changesStore, markRead } from "@/lib/ledger/own-changes";
import { introFrom } from "@/lib/ledger/own-intro";
import { pageHref } from "@/lib/ledger/routes";
import { closeEverything, openOverlay, openPanel, showToast, uiStore } from "@/lib/ledger/ui-store";
import { changeWork, workStore } from "@/lib/ledger/work";

import { usePipeline } from "../shell/PipelineContext";
import { useAsk } from "../shell/use-ask";

import { useChatAction } from "./use-chat-action";

/** Does what a quick action, a search result or a spoken command says. */
export function useRunAction() {
  const router = useRouter();
  const { pipeline, info } = usePipeline();
  const ask = useAsk();
  const chatAction = useChatAction(ask);
  return useCallback(
    (action: RunAction) => {
      const go = (href: string) => {
        closeEverything();
        router.push(href);
      };
      switch (action.kind) {
        case "switch":
          return go(pageHref(action.pipeline, "home"));
        case "overlay":
          return openOverlay(action.name);
        case "chat":
          showChat(pipeline, action.id);
          return go(pageHref(pipeline, "ask"));
        case "newChat":
          newChat(pipeline);
          return go(pageHref(pipeline, "ask"));
        case "add":
          closeEverything();
          return openPanel("more", "add");
        case "leaveOut": {
          const items = workStore(pipeline)
            .get()
            .items.filter((item) => action.names.includes(item.name));
          const undo = leaveOut(pipeline, items, "You said it out loud");
          const [first] = items;
          return showToast(
            items.length === 1 && first
              ? `${first.name} is off your list`
              : `${items.length} ${info.unit} are off your list`,
            undo,
          );
        }
        case "readAll": {
          const undoNotes = changeWork(pipeline, (work) => ({
            ...work,
            notifications: work.notifications.map((note) => ({ ...note, fresh: false })),
          }));
          const undoChanges =
            pipeline === "map"
              ? markRead(allChanges(changesStore.get()).map((change) => change.id))
              : null;
          return showToast("Everything is marked as read", () => {
            undoNotes();
            undoChanges?.();
          });
        }
        case "intro":
          return showToast("Saved as your introduction", introFrom(action.said));
        case "tour":
          tourWanted.set(true);
          return go(pageHref(pipeline, "home"));
        case "undo":
          return uiStore.get().toast?.undo?.();
        case "back":
          closeEverything();
          return router.back();
        case "close":
          return closeEverything();
        case "panel":
        case "item":
          closeEverything();
          return void chatAction(action);
        default:
          return void chatAction(action);
      }
    },
    [chatAction, info.unit, pipeline, router],
  );
}
