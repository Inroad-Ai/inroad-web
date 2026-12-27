"use client";

import { useState } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";

/** The ask box at the foot of the home page; it opens Ask Inroad with the question. */
export function HomeAsk() {
  const { show } = useAsk();
  const [question, setQuestion] = useState("");
  return (
    <form
      className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-card border border-accent-line p-2 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        if (!question.trim()) return;
        show(question.trim());
        setQuestion("");
      }}
    >
      <Input
        aria-label="Ask Inroad"
        placeholder="Ask, or say who you want to meet"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
      />
      <Button type="submit" className="h-11 w-11" disabled={!question.trim()}>
        <Ic n="arrow" size="s" />
        <span className="sr-only">Ask</span>
      </Button>
    </form>
  );
}
