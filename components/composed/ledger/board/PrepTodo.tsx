"use client";

import { useState } from "react";

import { NO_NOTES, changeNotes, todosOf, toggleTodo } from "@/lib/ledger/work-prep";
import type { Call, CallNotes } from "@/lib/ledger/work-prep";
import { showToast } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Section } from "../ui/Section";

export function PrepTodo({ call, notes = NO_NOTES }: { call: Call; notes?: CallNotes }) {
  const { pipeline } = usePipeline();
  const [text, setText] = useState<string | null>(null);
  const todos = todosOf(call.prep, notes);
  const add = () => {
    const next = text?.trim() ?? "";
    if (next && !todos.some((todo) => todo.text === next))
      changeNotes(pipeline, call.id, { added: [...notes.added, next] });
    setText(null);
  };
  const remove = (gone: string) =>
    showToast(
      "Taken off the list",
      changeNotes(pipeline, call.id, { added: notes.added.filter((entry) => entry !== gone) }),
    );
  return (
    <Section
      title="Before the call"
      side={
        text === null ? (
          <button type="button" className="lk" onClick={() => setText("")}>
            Add one
          </button>
        ) : null
      }
    >
      <ul className="tdl">
        {todos.map((todo) => (
          <li key={todo.text}>
            <button
              type="button"
              role="checkbox"
              aria-checked={todo.done}
              aria-label={todo.text}
              className={todo.done ? "cb rnd on" : "cb rnd"}
              onClick={() => toggleTodo(pipeline, call, todo.text)}
            >
              {todo.done ? <Icon name="check" size={12} /> : null}
            </button>
            <span>{todo.text}</span>
            {todo.own ? (
              <IconButton
                icon="x"
                size={14}
                label={`Take off ${todo.text}`}
                onClick={() => remove(todo.text)}
              />
            ) : null}
          </li>
        ))}
      </ul>
      {text === null ? null : (
        <form
          className="ask"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <input
            type="text"
            aria-label="What to do before the call"
            placeholder="What else to do"
            autoFocus
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setText(null);
            }}
          />
          <Button small type="submit">
            {text.trim() ? "Add it" : "Close"}
          </Button>
        </form>
      )}
    </Section>
  );
}
