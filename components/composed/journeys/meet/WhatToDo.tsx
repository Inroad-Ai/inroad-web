import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { Todo } from "@/lib/data/calls";

import { CallCard } from "./CallCard";

/** Open promises, the next step and who is left to meet, each with where to go. */
export function WhatToDo({ todos }: { todos: Todo[] }) {
  return (
    <CallCard title="What to do now">
      {todos.length ? (
        <ul className="divide-y divide-line">
          {todos.map((todo, i) => (
            <li key={todo.key} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <span
                aria-hidden
                className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-surface-raised text-ink-muted"
              >
                <Ic n={todo.icon} />
              </span>
              <span className="min-w-0 flex-1 basis-40">
                <span className="block break-words font-sans-semibold text-ink">{todo.title}</span>
                <span className="block text-ink-muted">{todo.detail}</span>
              </span>
              <Button
                href={todo.href}
                size="sm"
                variant={i ? "quiet" : "primary"}
                className="border-solid max-sm:h-11"
              >
                {todo.action}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Nothing is waiting on you.</p>
      )}
    </CallCard>
  );
}
