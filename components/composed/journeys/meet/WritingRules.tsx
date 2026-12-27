"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import {
  MAX_RULE,
  MAX_RULES,
  PRESET_RULES,
  hasRule,
  ownRules,
  ruleProblem,
  toggleRule,
} from "@/lib/data/writing-rules";

function OwnRule({
  rule,
  at,
  rules,
  busy,
  onSave,
  onProblem,
}: {
  rule: string;
  at: number;
  rules: string[];
  busy: boolean;
  onSave: (next: string[]) => void;
  onProblem: (problem: string) => void;
}) {
  const [text, setText] = useState<string | null>(null);

  if (text !== null) {
    return (
      <li className="py-3">
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const problem = ruleProblem(rules, text, at);
            if (problem) return onProblem(problem);
            onSave(rules.map((other, i) => (i === at ? text : other)));
            setText(null);
          }}
        >
          <Input
            aria-label="Your rule"
            autoFocus
            maxLength={MAX_RULE}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" size="sm" className="max-sm:h-11" disabled={busy}>
            Save
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="max-sm:h-11"
            onClick={() => setText(null)}
          >
            Cancel
          </Button>
        </form>
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-2 py-3 text-sm">
      <span className="min-w-0 flex-1 basis-48 break-words font-sans-semibold text-ink">
        {rule}
      </span>
      <Button
        type="button"
        size="sm"
        variant="quiet"
        className="border-solid max-sm:h-11"
        disabled={busy}
        aria-label={`Edit: ${rule}`}
        onClick={() => setText(rule)}
      >
        Edit
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="max-sm:h-11"
        disabled={busy}
        aria-label={`Remove: ${rule}`}
        onClick={() => onSave(rules.filter((_, i) => i !== at))}
      >
        Remove
      </Button>
    </li>
  );
}

/** The ready rules as switches, then her own with edit and remove. */
export function WritingRules({
  rules,
  busy,
  onSave,
  onProblem,
}: {
  rules: string[];
  busy: boolean;
  onSave: (next: string[]) => void;
  onProblem: (problem: string) => void;
}) {
  const full = rules.length >= MAX_RULES;
  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">Your rules for every message</h2>
      <p className="mt-1 text-xs text-ink-muted">These apply to all your pipelines.</p>
      <ul className="mt-2 divide-y divide-line">
        {PRESET_RULES.map((preset) => {
          const on = hasRule(rules, preset.rule);
          return (
            <li key={preset.rule} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-sans-semibold text-ink">{preset.title}</p>
                <p className="text-sm text-ink-muted">{preset.hint}</p>
              </div>
              <span className="grid min-h-11 place-items-center">
                <Switch
                  checked={on}
                  label={preset.title}
                  disabled={busy || (!on && full)}
                  onChange={() => onSave(toggleRule(rules, preset.rule))}
                />
              </span>
            </li>
          );
        })}
        {ownRules(rules).map(({ rule, at }) => (
          <OwnRule
            key={rule}
            rule={rule}
            at={at}
            rules={rules}
            busy={busy}
            onSave={onSave}
            onProblem={onProblem}
          />
        ))}
      </ul>
    </section>
  );
}

export function AddRule({
  rules,
  busy,
  onSave,
  onProblem,
}: {
  rules: string[];
  busy: boolean;
  onSave: (next: string[]) => void;
  onProblem: (problem: string) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">Add a rule in your words</h2>
      {rules.length < MAX_RULES ? (
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const problem = ruleProblem(rules, draft);
            if (problem) return onProblem(problem);
            onSave([...rules, draft]);
            setDraft("");
          }}
        >
          <Input
            aria-label="A new rule"
            placeholder="For example: never use the word synergy"
            maxLength={MAX_RULE}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button
            type="submit"
            size="md"
            variant="quiet"
            className="border-solid max-sm:h-11"
            disabled={busy || !draft.trim()}
          >
            Add rule
          </Button>
        </form>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">
          You have {MAX_RULES} rules. Remove one to add another.
        </p>
      )}
    </section>
  );
}
