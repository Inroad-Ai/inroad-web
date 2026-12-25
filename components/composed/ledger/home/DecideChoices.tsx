"use client";

import { showToast } from "@/lib/ledger/ui-store";
import { pickPeople } from "@/lib/ledger/own-changes";
import { approve, watchPart } from "@/lib/ledger/work-approvals";
import { saveAnswer } from "@/lib/ledger/work-home";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";

type Kind = "reason" | "sources" | "watch";

interface Choice {
  name: string;
  detail: string;
}

const CHOICES: Record<Kind, { text: string; list: Choice[] }> = {
  reason: {
    text: "Why do you want to meet founders?",
    list: [
      { name: "To learn how they started", detail: "What you told us first" },
      { name: "To find a job with one of them", detail: "What you ask about now" },
      { name: "Both", detail: "We write to people who hire first" },
    ],
  },
  sources: {
    text: "How many people work at Stillwater Mind?",
    list: [
      { name: "210", detail: "Their own team page, 1 January" },
      { name: "260", detail: "A news story, 12 December" },
    ],
  },
  watch: {
    text: "We tell you when a price, a team or a page changes.",
    list: [
      { name: "Yes, watch all of them", detail: "Five companies in remote monitoring" },
      { name: "Not now", detail: "You can start any time from the list" },
    ],
  },
};

interface DecideChoicesProps {
  id: string;
  kind: Kind;
  onDone: () => void;
}

export function DecideChoices({ id, kind, onDone }: DecideChoicesProps) {
  const { pipeline } = usePipeline();
  const { text, list } = CHOICES[kind];

  const pick = (choice: Choice, index: number) => {
    onDone();
    if (kind === "sources") {
      const undo = pickPeople(choice.name);
      return showToast(`We use ${choice.name} from now on`, undo);
    }
    if (kind === "watch" && index === 0) {
      return showToast("You watch remote monitoring", watchPart(pipeline, id, "Remote monitoring"));
    }
    const undoYes = approve(pipeline, id, `You chose: ${choice.name}`, text);
    const undoAnswer = kind === "reason" ? saveAnswer(pipeline, text, choice.name) : undefined;
    showToast(
      kind === "reason" ? "Your next messages use this reason" : "We do not watch it for now",
      () => {
        undoAnswer?.();
        undoYes();
      },
    );
  };

  return (
    <>
      <small className="pmh">{text}</small>
      {list.map((choice, index) => (
        <button
          key={choice.name}
          type="button"
          className="two2"
          onClick={() => pick(choice, index)}
        >
          <Icon name="right" size={15} />
          <span>
            {choice.name}
            <small>{choice.detail}</small>
          </span>
        </button>
      ))}
    </>
  );
}
