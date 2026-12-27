"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { actionError } from "@/lib/data/meet-people";
import { saveMyAskAndGive } from "@/lib/data/meet-introduction";

const MAX_LINE = 200;

/** What she asks of people and what she gives back, in her own words. */
export function IntroAskGive({
  goalId,
  ask,
  give,
}: {
  goalId: string;
  ask: string | null;
  give: string | null;
}) {
  const [editing, setEditing] = useState<{ ask: string; give: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(values: { ask: string; give: string }) {
    setBusy(true);
    setError(null);
    try {
      // Only what changed, and never an empty line.
      const changed = {
        ...(values.ask.trim() && values.ask.trim() !== ask ? { you_ask: values.ask.trim() } : {}),
        ...(values.give.trim() && values.give.trim() !== give
          ? { you_give: values.give.trim() }
          : {}),
      };
      if (Object.keys(changed).length) await saveMyAskAndGive(goalId, changed);
      setEditing(null);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  const rows = [
    { icon: "send", label: "You ask", value: ask },
    { icon: "check", label: "You give", value: give },
  ];
  return (
    <Panel
      title="You ask, you give"
      action={
        editing ? undefined : (
          <button
            type="button"
            className="text-sm text-accent underline underline-offset-4 max-sm:min-h-11"
            onClick={() => setEditing({ ask: ask ?? "", give: give ?? "" })}
          >
            Change
          </button>
        )
      }
    >
      {editing ? (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void save(editing);
          }}
        >
          <Field label="You ask" htmlFor="intro-ask">
            <Input
              id="intro-ask"
              autoFocus
              maxLength={MAX_LINE}
              value={editing.ask}
              onChange={(event) => setEditing({ ...editing, ask: event.target.value })}
            />
          </Field>
          <Field label="You give" htmlFor="intro-give">
            <Input
              id="intro-give"
              maxLength={MAX_LINE}
              value={editing.give}
              onChange={(event) => setEditing({ ...editing, give: event.target.value })}
            />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="max-sm:h-11" loading={busy}>
              Save
            </Button>
            <Button
              type="button"
              size="sm"
              variant="quiet"
              className="border-solid max-sm:h-11"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
          </div>
          {error ? <Notice>{error}</Notice> : null}
        </form>
      ) : (
        <ul className="grid gap-3">
          {rows.map((row) => (
            <li key={row.label} className="flex gap-2.5">
              <span className="mt-0.5 text-success">
                <Ic n={row.icon} size="s" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-sans-semibold text-ink">{row.label}</span>
                <span className="block break-words text-sm text-ink-muted">
                  {row.value ?? "Not written yet."}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
