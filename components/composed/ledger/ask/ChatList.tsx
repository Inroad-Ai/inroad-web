"use client";

import { useState } from "react";

import { findChats, newChat, openChat } from "@/lib/ledger/chat";
import type { Chats } from "@/lib/ledger/chat";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { ChatRow } from "./ChatRow";

interface ChatListProps {
  state: Chats;
  /** Called when a chat was picked or a new one started. */
  onPick: () => void;
}

export function ChatList({ state, onPick }: ChatListProps) {
  const { pipeline } = usePipeline();
  const [words, setWords] = useState("");
  const shown = findChats(state.chats, words);
  const current = openChat(state)?.id;
  return (
    <aside className="chs" aria-label="Earlier chats">
      <h2 className="h2">Earlier</h2>
      <div className="ask sm">
        <label className="sr" htmlFor="chat-search">
          Search your chats
        </label>
        <input
          id="chat-search"
          type="search"
          placeholder="Search your chats"
          value={words}
          onChange={(event) => setWords(event.target.value)}
        />
        <Icon name="search" size={15} />
      </div>
      {shown.map((chat) => (
        <ChatRow key={chat.id} chat={chat} open={chat.id === current} onPick={onPick} />
      ))}
      {shown.length ? null : (
        <p className="mu che" role="status">
          {words ? `No chat has “${words}” in it` : "Your chats show here"}
        </p>
      )}
      <Button
        icon="plus"
        onClick={() => {
          newChat(pipeline);
          onPick();
        }}
      >
        Start a new chat
      </Button>
    </aside>
  );
}
