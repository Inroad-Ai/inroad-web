"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LOST_REASONS, MAX_LOST_REASON } from "@/lib/founder/lost-reasons";

const OTHER = "other";

/** Why they said no: pick one, or type your own. An empty value means no reason. */
export function LostReason({
  name,
  value,
  disabled,
  onChange,
}: {
  name: string;
  value: string;
  disabled?: boolean;
  onChange: (reason: string) => void;
}) {
  const listed = LOST_REASONS.some((each) => each.value === value);
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState(listed ? "" : value);
  const custom = typing || (value !== "" && !listed);

  function keep(event: FormEvent) {
    event.preventDefault();
    if (typed.trim()) onChange(typed.trim());
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`Why ${name} said no`}
        disabled={disabled}
        value={custom ? OTHER : value}
        onChange={(event) => {
          const next = event.target.value;
          setTyping(next === OTHER);
          if (next !== OTHER) onChange(next);
        }}
        className="h-9 min-w-0 max-w-full rounded-sm border border-line-control bg-paper px-2 text-sm text-ink max-sm:h-11"
      >
        <option value="">Pick a reason</option>
        {LOST_REASONS.map((each) => (
          <option key={each.value} value={each.value}>
            {each.value}
          </option>
        ))}
        <option value={OTHER}>Something else</option>
      </select>
      {custom ? (
        <form className="flex min-w-0 flex-1 basis-48 items-center gap-2" onSubmit={keep}>
          <Input
            aria-label={`Their reason, ${name}`}
            placeholder="Their reason"
            maxLength={MAX_LOST_REASON}
            value={typed}
            disabled={disabled}
            onChange={(event) => setTyped(event.target.value)}
          />
          <Button
            type="submit"
            size="sm"
            variant="quiet"
            disabled={disabled || !typed.trim() || typed.trim() === value}
            className="max-sm:h-11"
          >
            Keep
          </Button>
        </form>
      ) : null}
    </div>
  );
}
