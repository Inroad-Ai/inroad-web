"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { MAX_RULE, MAX_RULES, hasRule, ruleProblem, toggleRule } from "@/lib/data/writing-rules";
import { FOUNDER_RULES, founderOwnRules } from "@/lib/founder/writing";

interface RulesProps {
  rules: string[];
  busy: boolean;
  onSave: (next: string[]) => void;
}

function Row({
  title,
  hint,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
}) {
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-sans-semibold text-ink">{title}</p>
        <p className="text-sm text-ink-muted">{hint}</p>
      </div>
      <span className="grid min-h-11 place-items-center">
        <Switch checked={checked} label={title} disabled={disabled} onChange={onChange} />
      </span>
    </li>
  );
}

/** The ready rules as switches, then the founder's own with remove. */
export function WritingRulesCard({
  rules,
  busy,
  onSave,
  neverFriday,
  onFriday,
}: RulesProps & { neverFriday: boolean; onFriday: (next: boolean) => void }) {
  const full = rules.length >= MAX_RULES;
  return (
    <section
      aria-labelledby="writing-rules"
      className="rounded-card border border-line bg-surface p-4"
    >
      <h2 id="writing-rules" className="font-sans-semibold text-ink">
        Your rules for every email
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {FOUNDER_RULES.map((ready) => {
          const on = hasRule(rules, ready.rule);
          return (
            <Row
              key={ready.rule}
              title={ready.title}
              hint={ready.hint}
              checked={on}
              disabled={busy || (!on && full)}
              onChange={() => onSave(toggleRule(rules, ready.rule))}
            />
          );
        })}
        <Row
          title="Never write on Friday"
          hint="No email is scheduled to go out on a Friday"
          checked={neverFriday}
          disabled={busy}
          onChange={() => onFriday(!neverFriday)}
        />
        {founderOwnRules(rules).map(({ rule, at }) => (
          <li key={rule} className="flex items-center gap-3 py-3">
            <span className="min-w-0 flex-1 break-words text-sm font-sans-semibold text-ink">
              {rule}
            </span>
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
        ))}
      </ul>
    </section>
  );
}

export function AddRuleCard({ rules, busy, onSave }: RulesProps) {
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <section
      aria-labelledby="writing-add"
      className="rounded-card border border-line bg-surface p-4"
    >
      <h2 id="writing-add" className="font-sans-semibold text-ink">
        Add a rule in your words
      </h2>
      {rules.length < MAX_RULES ? (
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const wrong = ruleProblem(rules, draft);
            setProblem(wrong);
            if (wrong) return;
            onSave([...rules, draft.trim()]);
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
      {problem ? (
        <p role="alert" className="mt-2 text-sm text-ink-muted">
          {problem}
        </p>
      ) : null}
    </section>
  );
}
