import type { Dispatch, SetStateAction } from "react";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import type { CallPromise } from "@/lib/api-client/meet-calls-pending";

export type Row = CallPromise & { key: number };

/** The promises while she is still editing them: done, the words, and who. */
export function PromiseRows({
  rows,
  name,
  days,
  onChange,
}: {
  rows: Row[];
  name: string;
  /** Whether a promise can have a day. */
  days: boolean;
  onChange: Dispatch<SetStateAction<Row[]>>;
}) {
  const change = (key: number, patch: Partial<CallPromise>) =>
    onChange((now) => now.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const add = () =>
    onChange((now) => [
      ...now,
      { text: "", done: false, key: Math.max(-1, ...now.map((row) => row.key)) + 1 },
    ]);

  return (
    <>
      {rows.length ? (
        <ul className="grid gap-3">
          {rows.map((row, index) => (
            <li key={row.key} className="flex flex-wrap items-center gap-2">
              <Checkbox
                aria-label={`Promise ${index + 1} is done`}
                checked={row.done}
                onChange={(event) => change(row.key, { done: event.target.checked })}
              />
              <Input
                className="min-w-0 flex-1 basis-48"
                aria-label={`Promise ${index + 1}`}
                value={row.text}
                onChange={(event) => change(row.key, { text: event.target.value })}
              />
              {days ? (
                <Input
                  type="date"
                  className="w-44"
                  aria-label={`Promise ${index + 1} is due`}
                  value={row.due ?? ""}
                  onChange={(event) => change(row.key, { due: event.target.value || null })}
                />
              ) : null}
              <Button
                type="button"
                size="xs"
                variant="quiet"
                className="border-solid max-sm:h-11"
                aria-label={`Promise ${index + 1} was made by ${row.by === "them" ? name : "you"}. Press to change.`}
                onClick={() => change(row.key, { by: row.by === "them" ? "you" : "them" })}
              >
                {row.by === "them" ? `${name} promised` : "You promised"}
              </Button>
              <Button
                type="button"
                size="xs"
                variant="ghost"
                className="max-sm:h-11"
                onClick={() => onChange((now) => now.filter((other) => other.key !== row.key))}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Nothing yet.</p>
      )}
      <Button
        type="button"
        size="xs"
        variant="quiet"
        className="border-solid mt-3 max-sm:h-11"
        onClick={add}
      >
        Add a promise
      </Button>
    </>
  );
}
