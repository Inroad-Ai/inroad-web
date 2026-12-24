"use client";

import { useState } from "react";

import type { Message } from "@/lib/ledger/work";

import { ItemMark } from "../ui/ItemMark";

const FIRST = 4;

interface QueueProps {
  queue: Message[];
  current: string;
  onOpen: (id: string) => void;
}

/** All messages that wait, as a row of buttons. */
export function Queue({ queue, current, onOpen }: QueueProps) {
  const [open, setOpen] = useState(false);
  const at = queue.findIndex((message) => message.id === current);
  const all = open || at >= FIRST || queue.length <= FIRST + 1;
  const shown = all ? queue : queue.slice(0, FIRST);
  return (
    <nav className="que" aria-label="Messages to read">
      {shown.map((message) => (
        <button
          key={message.id}
          type="button"
          className={message.id === current ? "on" : ""}
          aria-current={message.id === current ? "true" : undefined}
          onClick={() => onOpen(message.id)}
        >
          <ItemMark name={message.about} size={24} />
          <span>
            <b>{message.about}</b>
            <small>{message.sendAt || message.when}</small>
          </span>
        </button>
      ))}
      {all ? null : (
        <button type="button" className="mo" onClick={() => setOpen(true)}>
          {queue.length - FIRST} more
        </button>
      )}
    </nav>
  );
}
