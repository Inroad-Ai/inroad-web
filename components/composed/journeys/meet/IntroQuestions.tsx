"use client";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";
import type { TheyMayAsk } from "@/lib/api-client/meet-introduction-pending";

/** Up to three things they may ask next, with her answer and where it is from. */
export function IntroQuestions({
  questions,
  onPractise,
}: {
  questions: TheyMayAsk[];
  onPractise: (answered: { question: string; text: string }[]) => void;
}) {
  const answered = questions.flatMap((q) =>
    q.answer ? [{ question: q.question, text: q.answer }] : [],
  );
  return (
    <Panel
      title="What they ask next"
      action={
        answered.length ? (
          <Button
            type="button"
            variant="quiet"
            size="sm"
            className="border-solid max-sm:h-11"
            icon={<Ic n="mic" size="s" />}
            onClick={() => onPractise(answered)}
          >
            {answered.length > 1 ? "Practise these" : "Practise this"}
          </Button>
        ) : undefined
      }
    >
      <ul className="grid gap-3 md:grid-cols-3">
        {questions.map((q) => (
          <li key={q.question} className="rounded-card bg-surface-raised/60 p-4">
            <p className="text-sm font-sans-semibold text-accent-hover">{q.question}</p>
            <p className="mt-2 text-sm text-ink">{q.answer ?? "No answer yet."}</p>
            {q.answer && q.source ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
                <Ic n="link" size="xs" />
                {q.source}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
