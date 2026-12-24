"use client";

import { useState } from "react";

import { IconButton } from "../ui/IconButton";

/** The way to talk to InRoad when there is no microphone. */
export function VoiceTyping({ onSay }: { onSay: (words: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      className="ask vty"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) onSay(text.trim());
      }}
    >
      <input
        type="text"
        aria-label="Type what you want to say"
        placeholder="Type what you want to say"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <IconButton icon="up" label="Send" className="pr" type="submit" disabled={!text.trim()} />
    </form>
  );
}
