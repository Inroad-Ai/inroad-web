"use client";

import { OUTCOME_LABEL, suggestNoReply } from "@/lib/outcomes";
import { PERSON_OUTCOMES, type Person, type PersonOutcome } from "@/lib/types";
import { Menu } from "@/components/ui/Menu";

import { Tag } from "@/components/ui/kit";

/** One-click ways to record how reaching someone went. `chips` lays the
 * options out as toggles; `menu` folds them into one button for dense rows.
 * Choosing the active outcome again clears it. */
export function OutcomeControl({
  person,
  onMark,
  disabled = false,
  variant = "menu",
}: {
  person: Person;
  onMark: (outcome: PersonOutcome | null) => void;
  disabled?: boolean;
  variant?: "menu" | "chips";
}) {
  const suggested = suggestNoReply(person);
  const current = person.outcome ?? null;

  if (variant === "chips") {
    return (
      <div
        role="group"
        aria-label={`Outcome for ${person.name}`}
        className="row wrap"
        style={{ gap: 8 }}
      >
        {PERSON_OUTCOMES.map((outcome) => (
          <button
            key={outcome}
            type="button"
            className={`pill ${current === outcome ? "on" : ""}`}
            aria-pressed={current === outcome}
            disabled={disabled}
            onClick={() => onMark(current === outcome ? null : outcome)}
          >
            {OUTCOME_LABEL[outcome]}
            {suggested && outcome === "no_reply" ? <Tag tone="amber">Suggested</Tag> : null}
          </button>
        ))}
      </div>
    );
  }

  return (
    <Menu
      label={`Mark how reaching ${person.name} went`}
      trigger={suggested ? "No reply? Mark it" : "Mark outcome"}
      disabled={disabled}
      items={[
        ...PERSON_OUTCOMES.map((outcome) => ({
          key: outcome,
          label: (
            <>
              {OUTCOME_LABEL[outcome]}
              {current === outcome ? " (selected)" : ""}
              {suggested && outcome === "no_reply" ? " (suggested)" : ""}
            </>
          ),
          onSelect: () => onMark(current === outcome ? null : outcome),
        })),
        ...(current
          ? [{ key: "clear", label: <>Clear outcome</>, onSelect: () => onMark(null) }]
          : []),
      ]}
    />
  );
}
