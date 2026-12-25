"use client";

import { useRouter } from "next/navigation";

import { nobodyFound, personAt } from "@/lib/ledger/draft-plain";
import { pageHref } from "@/lib/ledger/routes";
import type { Item, PageKey } from "@/lib/ledger/types";
import { closeEverything } from "@/lib/ledger/ui-store";
import { ANSWER, REMINDER, THANKS, writeFirst } from "@/lib/ledger/work-letters";
import { letterState } from "@/lib/ledger/work-links";
import { callTold } from "@/lib/ledger/work-settled";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

export interface ItemStep {
  label: string;
  icon: string;
  run: () => void;
}

const FIRST = {
  find: "Write the first email",
  job: "Get resume and note ready",
  meet: "Write the first message",
  map: "Ask them a question",
};

/** The one next thing to do with an item, from where it is now. */
export function useItemStep(item: Item): ItemStep {
  const { pipeline, info, data } = usePipeline();
  const work = useWork();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const go = (page: PageKey, about = "") => {
    closeEverything();
    router.push(`${pageHref(pipeline, page)}${about ? `?about=${encodeURIComponent(about)}` : ""}`);
  };
  const letter = (start: string) => () => openMessage(`${start}${item.id}`);
  const person =
    pipeline === "meet" ? item.name : pipeline === "map" ? personAt(item.name) : item.person;
  const waiting = work.messages.find(
    (message) =>
      message.status === "waiting" && (message.about === item.name || message.id === item.id),
  );

  if (pipeline === "map") {
    if (waiting)
      return { label: "Read the question", icon: "chat", run: () => openMessage(waiting.id) };
    const first = person ? person.split(" ")[0] : "them";
    return {
      label: `Ask ${first} a question`,
      icon: "chat",
      run: () => openMessage(writeFirst(pipeline, item)),
    };
  }
  switch (item.stage) {
    case "Written":
    case "Ready":
      return {
        label: `Read the ${info.draftWord}`,
        icon: "mail",
        run: () => openMessage(waiting?.id ?? writeFirst(pipeline, item)),
      };
    case "Sent":
      return {
        label:
          letterState(work, `${REMINDER}${item.id}`) === "planned"
            ? "Open the reminder"
            : "Write a reminder",
        icon: "clock",
        run: letter(REMINDER),
      };
    case "Answered":
      if (person !== data.thread.who)
        return { label: "Write an answer", icon: "edit", run: letter(ANSWER) };
      return {
        label: { find: "Read my answer", job: "Pick a time", meet: "Answer them" }[pipeline],
        icon: "edit",
        run: () => go("reply"),
      };
    case "Call booked":
    case "Interview":
      return {
        label: callTold(work, item.name)
          ? "See how it went"
          : item.stage === "Interview"
            ? "Prepare the interview"
            : "Prepare the call",
        icon: "cal",
        run: () => go("prep", person === data.prep?.who ? "" : item.id),
      };
    case "Offer":
    case "Customer":
    case "Met":
      if (person !== data.done.who)
        return { label: "Write a thank you", icon: "edit", run: letter(THANKS) };
      return {
        label: { find: "See how it happened", job: "See the offer", meet: "See what is next" }[
          pipeline
        ],
        icon: "star",
        run: () => go("done"),
      };
    default:
      return {
        label: nobodyFound(item) && pipeline === "find" ? "Write to the company" : FIRST[pipeline],
        icon: "edit",
        run: () => openMessage(writeFirst(pipeline, item)),
      };
  }
}
