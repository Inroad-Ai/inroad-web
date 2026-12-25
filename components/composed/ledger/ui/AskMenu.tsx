"use client";

import { useRef } from "react";

import { PLACE_QUESTIONS, USUAL_QUESTIONS } from "@/lib/ledger/chat-suggest";
import { togglePopover, openOverlay, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useAsk } from "../shell/use-ask";

import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { Mark } from "./Mark";
import { Popover } from "./Popover";

interface AskMenuProps {
  /** Where the button sits. Known places have their own questions. Must be unique on the page. */
  id: string;
  label?: string;
  /** What the question is about, shown in the chat as context. */
  about?: string;
  questions?: string[];
}

/** Ask InRoad about one thing on the page. The answer opens in the chat with that thing attached. */
export function AskMenu({ id, label = "Ask InRoad", about, questions }: AskMenuProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const popover = `ask-${id}`;
  const open = useStore(uiStore).popover === popover;
  const ask = useAsk();
  const list = questions ?? PLACE_QUESTIONS[id] ?? USUAL_QUESTIONS;
  return (
    <>
      <button
        type="button"
        className="akp"
        ref={anchor}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => togglePopover(popover)}
      >
        <Mark size={17} />
        <span>{label}</span>
        <Icon name="down" size={13} />
      </button>
      <Popover id={popover} anchor={anchor} className="wide" label="Questions you can ask">
        {list.map((question) => (
          <button key={question} type="button" onClick={() => ask(question, about)}>
            <Icon name="chat" size={15} />
            {question}
          </button>
        ))}
        <form
          className="ask"
          onSubmit={(event) => {
            event.preventDefault();
            const typed = new FormData(event.currentTarget).get("question");
            if (typeof typed === "string" && typed.trim()) ask(typed.trim(), about);
          }}
        >
          <input
            name="question"
            type="text"
            aria-label="Ask about this"
            placeholder="Ask about this"
          />
          <IconButton icon="mic" label="Talk instead" onClick={() => openOverlay("voice")} />
        </form>
      </Popover>
    </>
  );
}
