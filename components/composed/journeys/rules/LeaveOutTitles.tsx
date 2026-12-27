"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { MAX_LEAVE_OUT } from "@/lib/data/choosing";

/** Job titles never put on the list, as labels that can be removed. */
export function LeaveOutTitles({
  titles,
  onChange,
  children,
}: {
  titles: string[];
  onChange: (next: string[]) => void;
  /** Who is never contacted, under a divider. */
  children?: ReactNode;
}) {
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");

  const add = () => {
    const title = value.trim();
    if (title && !titles.some((t) => t.toLowerCase() === title.toLowerCase())) {
      onChange([...titles, title]);
    }
    setValue("");
    setAdding(false);
  };

  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">Always leave out</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {titles.map((title) => (
          <li
            key={title}
            className="flex min-h-11 items-center gap-1 rounded-md border border-line pl-3 text-sm text-ink sm:min-h-9"
          >
            {title}
            <button
              type="button"
              aria-label={`Stop leaving out ${title}`}
              className="grid h-11 w-11 place-items-center rounded-sm text-accent sm:h-9 sm:w-9"
              onClick={() => onChange(titles.filter((t) => t !== title))}
            >
              <Ic n="x" size="s" />
            </button>
          </li>
        ))}
        {!adding && titles.length < MAX_LEAVE_OUT ? (
          <li>
            <Button
              variant="quiet"
              size="md"
              className="border-solid max-sm:h-11"
              icon={<Ic n="plus" size="s" />}
              onClick={() => setAdding(true)}
            >
              Leave out something else
            </Button>
          </li>
        ) : null}
      </ul>
      {adding ? (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <Input
            autoFocus
            aria-label="Job title to leave out"
            placeholder="For example: investor"
            maxLength={100}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <Button type="submit" size="md" disabled={!value.trim()}>
            Add
          </Button>
        </form>
      ) : null}
      <p className="mt-3 text-xs text-ink-muted">
        People left out earlier come back only with the next search.
      </p>
      {children ? <div className="mt-4 border-t border-line pt-4">{children}</div> : null}
    </section>
  );
}
