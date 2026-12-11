"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { JOURNEYS, suggestJourney } from "@/lib/journeys/suggest";
import { useGoals } from "@/lib/workspace/goals";

/** Turns what the user explored into a goal. Saved items are kept. */
export function GoalMaker({ initial, onCancel }: { initial: string; onCancel?: () => void }) {
  const router = useRouter();
  const { addGoal } = useGoals();
  const [text, setText] = useState(initial);
  const journey = text.trim() ? suggestJourney(text) : null;

  return (
    <section
      className="rounded-md border border-line-strong p-5"
      aria-label="Turn this into a goal"
    >
      <h2 className="font-serif text-xl text-ink">Turn this into a goal</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Edit the sentence if you like. Everything you saved stays where it is.
      </p>
      <div className="mt-4">
        <Field label="Your goal" htmlFor="explore-goal">
          <Textarea
            id="explore-goal"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="For example: find a backend role at a climate company"
          />
        </Field>
      </div>
      {journey ? (
        <p className="mt-3 text-sm text-ink">
          This looks like <b>{JOURNEYS[journey].name}</b>. {JOURNEYS[journey].blurb}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          disabled={!journey}
          onClick={() => {
            if (!journey) return;
            addGoal(text.trim(), journey);
            router.push("/overview");
          }}
        >
          Create goal
        </Button>
        <Button variant="quiet" onClick={() => setText("")}>
          Write a different goal
        </Button>
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </section>
  );
}
