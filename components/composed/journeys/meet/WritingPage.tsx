"use client";

import { useState } from "react";

import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetchWritingRules, saveWritingRules } from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { actionError } from "@/lib/data/meet-people";
import { invalidate, useLive } from "@/lib/data/use-live";
import { cleanRules, MAX_RULE, MAX_RULES, ruleProblem } from "@/lib/data/writing-rules";

import { MeetGate } from "./MeetGate";

function Rules({ rules }: { rules: string[] }) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<{ at: number; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(next: string[], after: () => void) {
    setBusy(true);
    setError(null);
    try {
      await saveWritingRules(cleanRules(next), await requireAccessToken());
      after();
      invalidate("writing-rules");
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  function add() {
    const problem = ruleProblem(rules, draft);
    if (problem) return setError(problem);
    void save([...rules, draft], () => setDraft(""));
  }

  function change() {
    if (!editing) return;
    const problem = ruleProblem(rules, editing.text, editing.at);
    if (problem) return setError(problem);
    void save(
      rules.map((rule, i) => (i === editing.at ? editing.text : rule)),
      () => setEditing(null),
    );
  }

  return (
    <div className="grid max-w-3xl gap-4">
      <Panel title="Your rules for every message">
        <p className="mb-3 text-sm text-ink-muted">
          Every message follows these, for all your goals. You can still change each one.
        </p>
        {rules.length ? (
          <ul className="grid gap-2">
            {rules.map((rule, i) => (
              <li key={rule} className="flex flex-wrap items-center gap-2 text-sm">
                {editing?.at === i ? (
                  <form
                    className="flex w-full flex-wrap items-center gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      change();
                    }}
                  >
                    <Input
                      aria-label={`Rule ${i + 1}`}
                      autoFocus
                      maxLength={MAX_RULE}
                      value={editing.text}
                      onChange={(event) => setEditing({ at: i, text: event.target.value })}
                    />
                    <Button type="submit" size="xs" loading={busy}>
                      Save
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() => setEditing(null)}
                    >
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 break-words text-ink">{rule}</span>
                    <Button
                      size="xs"
                      variant="quiet"
                      disabled={busy}
                      aria-label={`Edit rule ${i + 1}`}
                      onClick={() => setEditing({ at: i, text: rule })}
                    >
                      Edit
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={busy}
                      aria-label={`Remove rule ${i + 1}`}
                      onClick={() =>
                        void save(
                          rules.filter((_, other) => other !== i),
                          () => setEditing(null),
                        )
                      }
                    >
                      Remove
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">No rules yet.</p>
        )}
      </Panel>
      {rules.length < MAX_RULES ? (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <Input
            aria-label="A new rule"
            placeholder="For example: at most four lines"
            maxLength={MAX_RULE}
            className="min-w-0 flex-1"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" size="sm" loading={busy} disabled={!draft.trim()}>
            Add rule
          </Button>
        </form>
      ) : (
        <p className="text-sm text-ink-muted">
          You have {MAX_RULES} rules. Remove one to add another.
        </p>
      )}
      {error ? <Notice boxed>{error}</Notice> : null}
    </div>
  );
}

function Loaded() {
  const state = useLive((token, signal) => fetchWritingRules(token, signal), "writing-rules");
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") {
    return <ErrorBlock what="your rules" message={state.message} onRetry={state.reload} />;
  }
  return <Rules rules={state.data} />;
}

export function WritingPage() {
  return (
    <Screen>
      <PageHeader title="How we write" icon="pen" />
      <MeetGate>{() => <Loaded />}</MeetGate>
    </Screen>
  );
}
