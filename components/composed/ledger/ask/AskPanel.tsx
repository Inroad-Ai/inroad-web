"use client";

import { useState } from "react";

import { usePathname } from "next/navigation";

import { allPages } from "@/lib/ledger/actions-list";
import { PANEL_ACTIONS } from "@/lib/ledger/actions-panel";
import { pageQuestions } from "@/lib/ledger/chat-suggest";
import { closePanel, openOverlay } from "@/lib/ledger/ui-store";

import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useAsk } from "../shell/use-ask";
import { useFirstDay } from "../shell/use-first-day";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";

import { useRunAction } from "./use-run-action";

export function AskPanel() {
  const { pipeline } = usePipeline();
  const { fresh } = useFirstDay();
  const page = usePathname().split("/").at(-1) ?? "home";
  const ask = useAsk();
  const run = useRunAction();
  const [text, setText] = useState("");
  const entry = allPages(pipeline).find(
    ({ action }) => action.kind === "page" && action.page === page,
  );
  const [title] = useState(
    () => document.querySelector(".ledger h1")?.textContent ?? entry?.name ?? "this page",
  );
  const talk = () => {
    closePanel();
    openOverlay("voice");
  };
  return (
    <SidePanel
      title="Ask InRoad"
      footer={
        <form
          className="ask"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) ask(text.trim(), title);
          }}
        >
          <input
            type="text"
            aria-label="Ask, or say what to do"
            placeholder="Ask, or say what to do"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <IconButton icon="mic" label="Talk" onClick={talk} />
          <IconButton icon="up" label="Send" className="pr" type="submit" disabled={!text.trim()} />
        </form>
      }
    >
      <div className="ctxb">
        <Icon name={entry?.icon ?? "eye"} size={16} />
        <span>
          It sees <b>{title}</b>, so you can say “this one”
        </span>
      </div>
      <div className="cks cl1">
        {pageQuestions(page, fresh).map((question) => (
          <button type="button" className="ck" key={question} onClick={() => ask(question, title)}>
            <Icon name="chat" size={14} />
            {question}
          </button>
        ))}
      </div>
      <h3>It can also do things</h3>
      <div className="cks">
        {PANEL_ACTIONS[pipeline].map(({ name, action }) => (
          <button type="button" className="ck" key={name} onClick={() => run(action)}>
            <Icon name="bolt" size={14} />
            {name}
          </button>
        ))}
      </div>
      <div className="vch">
        <span className="orb xs" />
        <div>
          <b>Hands full?</b>
          <small>Say it. You see your words while you talk.</small>
        </div>
        <Button small icon="mic" onClick={talk}>
          Talk
        </Button>
      </div>
    </SidePanel>
  );
}
