"use client";

import { useState } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";

/** The ask box beside the greeting; it opens Ask IntroLee with the question. */
export function HomeAsk() {
  const { show } = useAsk();
  const [question, setQuestion] = useState("");
  return (
    <form
      className="flex w-full items-center gap-2 rounded-card border border-accent-line p-2 shadow-card lg:max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        if (!question.trim()) return;
        show(question.trim());
        setQuestion("");
      }}
    >
      <Input
        aria-label="Ask IntroLee"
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
