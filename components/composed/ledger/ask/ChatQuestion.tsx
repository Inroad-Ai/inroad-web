"use client";

import { useState } from "react";

import type { Exchange } from "@/lib/ledger/chat-types";

import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

interface ChatQuestionProps {
  exchange: Exchange;
  onAskAgain: (question: string) => void;
}

/** What the person asked. It can be changed and asked again. */
export function ChatQuestion({ exchange, onAskAgain }: ChatQuestionProps) {
  const [text, setText] = useState<string | null>(null);
  if (text === null)
    return (
      <div className="meq">
        <IconButton
          icon="edit"
          label="Change this question"
          size={14}
          onClick={() => setText(exchange.question)}
        />
        <div className="me">
          {exchange.about ? <small>About {exchange.about}</small> : null}
          {exchange.question}
        </div>
      </div>
    );
  return (
    <form
      className="mee"
      onSubmit={(event) => {
        event.preventDefault();
        const question = text.trim();
        if (!question) return;
        setText(null);
        onAskAgain(question);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setText(null);
      }}
    >
      <label className="sr" htmlFor={`edit-${exchange.id}`}>
        Your question
      </label>
      <textarea
        id={`edit-${exchange.id}`}
        value={text}
        rows={2}
        autoFocus
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }}
      />
      <div className="rw">
        <Button small look="primary" type="submit" disabled={!text.trim()}>
          Ask again
        </Button>
        <Button small look="quiet" onClick={() => setText(null)}>
          Keep it as it was
        </Button>
      </div>
    </form>
  );
}
