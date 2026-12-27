"use client";

import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";

export const STARTERS = [
  { label: "Find my next role", goal: "Find my next role" },
  { label: "Find customers for my product", goal: "Find customers for my product" },
  { label: "Explore an industry", goal: "Explore an industry" },
  { label: "Meet people", goal: "Meet people in my field" },
];

export function StepTell({
  about,
  goal,
  unreadable,
  error,
  disabled = false,
  onChange,
}: {
  about: string;
  goal: string;
  unreadable: boolean;
  error: string | null;
  /** True while the answers are being read, so nothing typed then is lost. */
  disabled?: boolean;
  onChange: (next: { about?: string; goal?: string }) => void;
}) {
  return (
    <div>
      <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
        Two questions about you.
      </h1>
      <p className="mt-3 text-sm text-ink-muted">
        Then you check what we understood and pick where to start.
      </p>
      <div className="mt-8 grid gap-8">
        <div>
          <label htmlFor="about" className="text-base font-sans-semibold text-ink">
            Who are you in one sentence?
          </label>
          <p id="about-hint" className="mt-1 text-sm text-ink-muted">
            Your background, what you do, however you would introduce yourself.
          </p>
          <Textarea
            id="about"
            aria-describedby="about-hint"
            className="mt-3"
            value={about}
            disabled={disabled}
            onChange={(e) => onChange({ about: e.target.value })}
          />
          {unreadable ? (
            <Notice boxed className="mt-3">
              We did not understand that. Write a few words about what you do.
            </Notice>
          ) : null}
        </div>
        <div>
          <label htmlFor="goal" className="text-base font-sans-semibold text-ink">
            What do you want in the next 90 days?{" "}
            <span className="font-sans text-ink-muted">(optional)</span>
          </label>
          <p id="goal-hint" className="mt-1 text-sm text-ink-muted">
            A role, customers, collaborators, learning, anything.
          </p>
          <Textarea
            id="goal"
            aria-describedby="goal-hint"
            className="mt-3"
            value={goal}
            disabled={disabled}
            onChange={(e) => onChange({ goal: e.target.value })}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {STARTERS.map((starter) => (
              <button
                key={starter.label}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ goal: starter.goal })}
                className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink hover:border-accent-line disabled:opacity-50 disabled:hover:border-line-strong"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>
        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </div>
  );
}
