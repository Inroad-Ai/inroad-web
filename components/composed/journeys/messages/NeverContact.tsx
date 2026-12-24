"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { addNeverContact, removeNeverContact, useDoNotContact } from "@/lib/data/do-not-contact";
import { neverEntry } from "@/lib/do-not-contact";

const NOT_AN_ENTRY = "Enter an email address or a company domain, like acme.com.";

/** The addresses and domains nothing is ever sent to, kept by the API.
 * `unsaved` are entries an earlier version kept in this browser only, which
 * protected nothing: they are shown until the person deals with them. */
export function NeverContact({
  unsaved,
  onForget,
}: {
  unsaved: string[];
  onForget: (entry: string) => void;
}) {
  const list = useDoNotContact();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const add = () => {
    const entry = neverEntry(typed);
    if (!entry) {
      setError(NOT_AN_ENTRY);
      return;
    }
    void run(async () => {
      await addNeverContact(entry);
      setTyped("");
    });
  };

  return (
    <div className="space-y-2">
      <Field
        label="Never contact"
        htmlFor="o-never"
        hint="Email addresses or company domains. Nothing is sent to them, and searches leave them out."
      >
        <div className="flex gap-2">
          <Input
            id="o-never"
            placeholder="name@company.com or company.com"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && typed.trim()) add();
            }}
          />
          <Button variant="quiet" size="md" disabled={busy || !typed.trim()} onClick={add}>
            Add
          </Button>
        </div>
      </Field>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {list.status === "error" ? (
        <ErrorBlock what="your list" message={list.message} onRetry={list.reload} />
      ) : null}
      {list.status === "ready" && list.data.length > 0 ? (
        <Entries
          entries={list.data.map((e) => ({ id: e.id, text: e.value }))}
          onRemove={(id) => void run(() => removeNeverContact(id))}
        />
      ) : null}
      {unsaved.length > 0 ? (
        <div className="space-y-2 rounded-md border border-line-strong p-3">
          <p className="text-sm text-ink">
            These were kept in this browser only and did not stop any email. Add each one as an
            address or a domain, then remove it here.
          </p>
          <Entries
            entries={unsaved.map((name) => ({ id: name, text: name }))}
            onRemove={onForget}
          />
        </div>
      ) : null}
    </div>
  );
}

function Entries({
  entries,
  onRemove,
}: {
  entries: { id: string; text: string }[];
  onRemove: (id: string) => void;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center gap-2 rounded-md bg-ink/5 px-2.5 py-1 text-sm text-ink"
        >
          {entry.text}
          <button
            type="button"
            aria-label={`Remove ${entry.text}`}
            className="text-ink-muted hover:text-ink"
            onClick={() => onRemove(entry.id)}
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
