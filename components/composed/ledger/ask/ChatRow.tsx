"use client";

import { useRef, useState } from "react";

import { deleteChat, renameChat, showChat } from "@/lib/ledger/chat";
import type { Chat } from "@/lib/ledger/chat-types";
import { closePopover, showToast, togglePopover } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

interface ChatRowProps {
  chat: Chat;
  open: boolean;
  onPick: () => void;
}

export function ChatRow({ chat, open, onPick }: ChatRowProps) {
  const { pipeline } = usePipeline();
  const [name, setName] = useState<string | null>(null);
  const more = useRef<HTMLButtonElement>(null);
  const menu = `chat-${chat.id}`;

  if (name !== null) {
    const save = () => {
      if (name.trim() && name.trim() !== chat.title)
        showToast("Renamed the chat", renameChat(pipeline, chat.id, name));
      setName(null);
    };
    return (
      <input
        className="chn"
        aria-label="Name of this chat"
        value={name}
        autoFocus
        onChange={(event) => setName(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") save();
          if (event.key === "Escape") setName(null);
        }}
      />
    );
  }
  return (
    <div className={open ? "chr on" : "chr"}>
      <button
        type="button"
        className="cho"
        aria-current={open || undefined}
        onClick={() => {
          showChat(pipeline, chat.id);
          onPick();
        }}
      >
        {chat.title}
        <small>{chat.when}</small>
      </button>
      <button
        type="button"
        className="chm0"
        ref={more}
        aria-haspopup="dialog"
        aria-label={`More for ${chat.title}`}
        onClick={() => togglePopover(menu)}
      >
        <Icon name="dots" size={15} />
      </button>
      <Popover id={menu} anchor={more} align="end" label="This chat">
        <button
          type="button"
          onClick={() => {
            closePopover();
            setName(chat.title);
          }}
        >
          <Icon name="edit" size={15} />
          Rename it
        </button>
        <button
          type="button"
          onClick={() => {
            closePopover();
            showToast("Deleted the chat", deleteChat(pipeline, chat.id));
          }}
        >
          <Icon name="trash" size={15} />
          Delete it
        </button>
      </Popover>
    </div>
  );
}
