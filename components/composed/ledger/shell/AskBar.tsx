"use client";

import { useRef, useState } from "react";

import { usePathname } from "next/navigation";

import { closePopover, openOverlay, togglePopover } from "@/lib/ledger/ui-store";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Popover } from "../ui/Popover";

import { ContextLink } from "./ContextLink";
import { usePipeline } from "./PipelineContext";
import { useAsk } from "./use-ask";
import { useWork } from "./use-work";

const TOOLS = [
  "Read web pages",
  "Use my lists and messages",
  "Look at my calendar",
  "Draw charts",
] as const;

interface AskBarProps {
  placeholder: string;
  className?: string;
  /** The chat page answers in place. Everywhere else the chat page opens with the question. */
  onAsk?: (question: string, context: string[]) => void;
}

/** The box to ask anything: add context, choose tools, talk, send. */
export function AskBar({ placeholder, className = "", onAsk }: AskBarProps) {
  const { data } = usePipeline();
  const work = useWork();
  const ask = useAsk();
  const page = usePathname().split("/").at(-1);
  const contextAnchor = useRef<HTMLButtonElement>(null);
  const toolsAnchor = useRef<HTMLButtonElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [context, setContext] = useState<string[]>([]);
  const [tools, setTools] = useState<string[]>([TOOLS[0], TOOLS[1]]);

  const toggle = (list: string[], entry: string) =>
    list.includes(entry) ? list.filter((other) => other !== entry) : [...list, entry];
  const send = () => {
    const question = text.trim();
    if (!question) return;
    setText("");
    if (onAsk) onAsk(question, context);
    else ask(question, context.join(", "));
    setContext([]);
  };
  const lists = [
    { name: data.pageNames.list, icon: "build", count: work.items.length },
    { name: data.pageNames.board, icon: "cols", count: 0 },
  ];

  return (
    <form
      className={`askb ${className}`.trim()}
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      {context.map((entry) => (
        <span className="ctxt" key={entry}>
          <span>{entry}</span>
          <button
            type="button"
            aria-label={`Remove ${entry}`}
            onClick={() => setContext(toggle(context, entry))}
          >
            <Icon name="x" size={12} />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="Ask InRoad"
        placeholder={placeholder}
        autoComplete="off"
      />
      <Button
        small
        icon="plus"
        ref={contextAnchor}
        aria-label="Add context"
        aria-haspopup="dialog"
        onClick={() => togglePopover(`context-${page}`)}
      >
        Add context
      </Button>
      <Popover
        id={`context-${page}`}
        anchor={contextAnchor}
        className="wide"
        label="Let it look at"
      >
        <small className="pmh">Let it look at</small>
        {lists.map((entry) => (
          <button
            key={entry.name}
            type="button"
            aria-pressed={context.includes(entry.name)}
            onClick={() => setContext(toggle(context, entry.name))}
          >
            <Icon name={context.includes(entry.name) ? "check" : entry.icon} size={15} />
            {entry.name}
            {entry.count ? <em>{entry.count}</em> : null}
          </button>
        ))}
        <button type="button" onClick={() => file.current?.click()}>
          <Icon name="file" size={15} />A file from my computer
        </button>
        <ContextLink
          onAdd={(link) => {
            if (!context.includes(link)) setContext([...context, link]);
            closePopover();
          }}
        />
        <button type="button" onClick={() => openOverlay("voice")}>
          <Icon name="mic" size={15} />
          What I say
        </button>
      </Popover>
      <input
        type="file"
        hidden
        ref={file}
        onChange={(event) => {
          const picked = event.target.files?.[0];
          if (picked && !context.includes(picked.name)) setContext([...context, picked.name]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        className="b s"
        ref={toolsAnchor}
        aria-haspopup="dialog"
        aria-label={`Tools, ${tools.length} on`}
        onClick={() => togglePopover(`tools-${page}`)}
      >
        <Icon name="bolt" size={15} />
        <span>Tools</span>
        <em>{tools.length}</em>
      </button>
      <Popover id={`tools-${page}`} anchor={toolsAnchor} className="wide" label="What it may use">
        <small className="pmh">What it may use</small>
        {TOOLS.map((tool) => (
          <button
            key={tool}
            type="button"
            role="switch"
            aria-checked={tools.includes(tool)}
            onClick={() => setTools(toggle(tools, tool))}
          >
            <span className={`cb ${tools.includes(tool) ? "on" : ""}`}>
              {tools.includes(tool) ? <Icon name="check" size={12} /> : null}
            </span>
            {tool}
          </button>
        ))}
        <p className="mu pmn">It never sends anything by itself.</p>
      </Popover>
      <Button small icon="mic" className="talk" onClick={() => openOverlay("voice")}>
        Talk
      </Button>
      <IconButton icon="up" label="Send" className="pr" type="submit" disabled={!text.trim()} />
    </form>
  );
}
