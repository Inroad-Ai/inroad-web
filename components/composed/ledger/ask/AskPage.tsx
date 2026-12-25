"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  askAgain,
  askQuestion,
  chatStore,
  newChat,
  openChat,
  pendingQuestion,
} from "@/lib/ledger/chat";
import { openOverlay, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { OwnPage } from "../own/OwnPage";
import { AskBar } from "../shell/AskBar";
import { usePipeline } from "../shell/PipelineContext";
import type { LedgerPageProps } from "../states/page-props";
import { useLeaveState } from "../states/use-page-state";
import { Button } from "../ui/Button";

import { ChatAnswer } from "./ChatAnswer";
import { ChatEmpty } from "./ChatEmpty";
import { ChatList } from "./ChatList";
import { ChatQuestion } from "./ChatQuestion";
import { useChatAction } from "./use-chat-action";

export function AskPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const chats = useStore(chatStore(pipeline));
  const waiting = useStore(pendingQuestion);
  const leave = useLeaveState();
  const [past, setPast] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const chat = state === "empty" ? undefined : openChat(chats);
  const newest = chat?.exchanges.at(-1);

  const ask = useCallback(
    (question: string, about = "") => {
      if (state) {
        if (state === "empty") newChat(pipeline);
        leave();
      }
      askQuestion(pipeline, question, about);
    },
    [pipeline, state, leave],
  );
  const act = useChatAction(ask);

  // A question from another page starts a chat of its own. React may run this twice, so the
  // question is taken out of the store before it is asked.
  useEffect(() => {
    const next = pendingQuestion.get();
    if (!waiting || !next) return;
    pendingQuestion.set(null);
    newChat(pipeline);
    askQuestion(pipeline, next.question, next.about);
  }, [waiting, pipeline]);

  const count = chat?.exchanges.length ?? 0;
  useEffect(() => {
    if (count > 1 || newest?.status === "reading")
      log.current?.lastElementChild?.scrollIntoView({ block: "start" });
  }, [count, newest?.id, newest?.status]);

  return (
    <OwnPage
      page="ask"
      title="Ask InRoad"
      icon="chat"
      tip="It answers from your lists, your messages and your rules. When it does not know, it says so."
      state={state === "fail" ? "fail" : ""}
      className="nop"
      actions={
        <>
          <Button icon="clock" className="pst" aria-pressed={past} onClick={() => setPast(!past)}>
            {past ? "Back to the chat" : "Earlier chats"}
          </Button>
          <Button icon="mic" className="tlk" onClick={() => openOverlay("voice")}>
            Talk instead
          </Button>
        </>
      }
    >
      <div className={past ? "akl past" : "akl"}>
        <ChatList
          state={state === "empty" ? { ...chats, open: "" } : chats}
          onPick={() => {
            setPast(false);
            if (state) leave();
          }}
        />
        {chat ? (
          <div className="akc">
            <div className="akm" ref={log} role="log" aria-label="Chat">
              {chat.exchanges.map((exchange) => (
                <div className="exc" key={exchange.id}>
                  <ChatQuestion
                    exchange={exchange}
                    onAskAgain={(question) => {
                      const after = chat.exchanges.indexOf(exchange) < count - 1;
                      const undo = askAgain(pipeline, exchange.id, question);
                      if (after) showToast("Asked again. The later answers went away.", undo);
                    }}
                  />
                  <ChatAnswer
                    exchange={exchange}
                    last={exchange === newest}
                    frozen={state === "load" && exchange === newest}
                    onAction={act}
                  />
                </div>
              ))}
            </div>
            <div className="akf">
              <AskBar
                key={chat.id}
                placeholder="Ask more about this"
                onAsk={(question, context) => ask(question, context.join(", "))}
              />
            </div>
          </div>
        ) : (
          <ChatEmpty onAsk={ask} />
        )}
      </div>
    </OwnPage>
  );
}
