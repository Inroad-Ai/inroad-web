"use client";

import { useState, type FormEvent } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import type { FounderCheck } from "@/lib/api-client/founder-fit";
import type { ProductRef } from "@/lib/data/founder";
import { saveChecks, useFounderChecks } from "@/lib/data/founder-fit";
import { importanceWords, KIND_HELP, MAX_CHECKS, ownCheck, wordsFrom } from "@/lib/founder/fit";

function Editor({ target, saved }: { target: ProductRef; saved: FounderCheck[] }) {
  const [checks, setChecks] = useState(saved);
  // A slider was moved and not saved yet.
  const [moved, setMoved] = useState(false);
  const [label, setLabel] = useState("");
  const [words, setWords] = useState("");
  const [kind, setKind] = useState<"mentions" | "avoid">("mentions");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);

  async function keep(next: FounderCheck[]) {
    setChecks(next);
    setMoved(false);
    setBusy(true);
    setMessage(null);
    try {
      await saveChecks(target, next);
      setMessage({ text: "Saved. Your list uses these checks now.", failed: false });
    } catch (caught) {
      setMessage({
        text: caught instanceof Error ? caught.message : "That did not save. Try again.",
        failed: true,
      });
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const found = wordsFrom(words);
    if (!label.trim() || !found.length) {
      setMessage({ text: "Give the check a name and at least one word.", failed: true });
      return;
    }
    setLabel("");
    setWords("");
    void keep([...checks, ownCheck(checks, label, found, kind)]);
  }

  return (
    <>
      {checks.length === 0 ? (
        <p className="text-sm text-ink-muted">You have no checks. Add one below.</p>
      ) : (
        <ul className="divide-y divide-line">
          {checks.map((check) => (
            <li key={check.id} className="py-3 first:pt-0">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="min-w-40 flex-1 break-words text-sm text-ink">{check.label}</p>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={check.importance ?? 3}
                  aria-label={`How important: ${check.label}`}
                  aria-valuetext={importanceWords(check.importance ?? 3)}
                  className="h-11 w-40 accent-accent max-sm:w-full sm:h-6"
                  onChange={(event) => {
                    setMoved(true);
                    setChecks(
                      checks.map((each) =>
                        each.id === check.id
                          ? { ...each, importance: Number(event.target.value) }
                          : each,
                      ),
                    );
                  }}
                  onPointerUp={() => (moved ? void keep(checks) : undefined)}
                  onKeyUp={() => (moved ? void keep(checks) : undefined)}
                />
                <span className="w-28 text-sm text-accent-hover">
                  {importanceWords(check.importance ?? 3)}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="max-sm:min-h-11"
                  aria-label={`Remove check: ${check.label}`}
                  disabled={busy}
                  onClick={() => void keep(checks.filter((each) => each.id !== check.id))}
                >
                  Remove
                </Button>
              </div>
              <p className="text-xs text-ink-muted">
                {KIND_HELP[check.kind]}
                {check.words?.length ? ` Words: ${check.words.join(", ")}.` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
      {checks.length < MAX_CHECKS ? (
        <form onSubmit={add} className="mt-3 grid gap-2 border-t border-line pt-3">
          <p className="text-sm font-sans-semibold text-ink">Add your own check</p>
          <Input
            aria-label="Name of the check"
            placeholder="For example: has a support chat"
            value={label}
            maxLength={80}
            onChange={(event) => setLabel(event.target.value)}
          />
          <Input
            aria-label="Words to look for, with commas between them"
            placeholder="Words to look for: live chat, support chat"
            value={words}
            onChange={(event) => setWords(event.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="What the words mean"
              value={kind}
              onChange={(event) => setKind(event.target.value as "mentions" | "avoid")}
            >
              <option value="mentions">They should say this</option>
              <option value="avoid">They should not say this</option>
            </Select>
            <Button type="submit" size="sm" loading={busy}>
              Add check
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">
          You can have {MAX_CHECKS} checks. Remove one to add another.
        </p>
      )}
      <div aria-live="polite">
        {message?.failed ? <Notice boxed>{message.text}</Notice> : null}
        {message && !message.failed ? (
          <p className="mt-2 text-sm text-ink-muted">{message.text}</p>
        ) : null}
      </div>
    </>
  );
}

/** "Your checks": what the founder wants to be true of a company. */
export function FounderChecks({ target }: { target: ProductRef }) {
  const checks = useFounderChecks(target);
  return (
    <Panel title="Your checks">
      {checks.status === "ready" ? (
        <Editor key={target.productId} target={target} saved={checks.data.checks} />
      ) : checks.status === "error" ? (
        <ErrorBlock what="your checks" message={checks.message} onRetry={checks.reload} />
      ) : (
        <Skeleton className="h-32" />
      )}
    </Panel>
  );
}
