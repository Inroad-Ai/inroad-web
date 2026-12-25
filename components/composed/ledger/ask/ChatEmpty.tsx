"use client";

import { firstQuestions } from "@/lib/ledger/chat-suggest";
import { withName } from "@/lib/ledger/greeting";

import { AskBar } from "../shell/AskBar";
import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { Icon } from "../ui/Icon";

export function ChatEmpty({ onAsk }: { onAsk: (question: string, about?: string) => void }) {
  const { pipeline, info } = usePipeline();
  const { fresh } = useFirstDay();
  return (
    <div className="ak0">
      <div className="orb s" />
      <h2 className="big">{withName("What do you want to know", info.firstName)}?</h2>
      <p className="ld">I know your {info.unit}, your messages and your rules.</p>
      <AskBar
        placeholder="Ask, or tell me what to do"
        className="lgb1"
        onAsk={(question, context) => onAsk(question, context.join(", "))}
      />
      <div className="sg4">
        {firstQuestions(pipeline, fresh).map(({ icon, question }) => (
          <button key={question} type="button" onClick={() => onAsk(question)}>
            <Icon name={icon} size={17} />
            <b>{question}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
