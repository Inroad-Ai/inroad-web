"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { saveFounderProduct, useFounderProduct, type ProductRef } from "@/lib/data/founder";
import { useAction } from "@/lib/data/founder-search-controls";
import { openQuestions, withAnswer, type Question } from "@/lib/founder/questions";

import { CountryPicker } from "../live/CountryPicker";

const storageKey = (productId: string) => `founder-questions:${productId}`;

/** Which questions the founder waved away, kept on this device. */
function readSkipped(productId: string): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey(productId)) ?? "[]");
    return Array.isArray(stored) ? stored.map(String) : [];
  } catch {
    return [];
  }
}

function QuestionCard({
  question,
  onSave,
  onSkip,
}: {
  question: Question;
  onSave: (value: string) => Promise<boolean>;
  onSkip: () => void;
}) {
  const [value, setValue] = useState("");
  const [countries, setCountries] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const id = `question-${question.id}`;
  const answer = question.id === "countries" ? countries.join(",") : value;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    await onSave(answer);
    setBusy(false);
  }

  return (
    <li className="rounded-card border border-line bg-surface p-4">
      <form onSubmit={submit} className="flex h-full flex-col gap-2">
        <label htmlFor={id} className="text-sm font-sans-semibold text-ink">
          {question.title}
        </label>
        <p className="text-sm text-ink-muted">{question.why}</p>
        <div className="mt-auto">
          {question.id === "countries" ? (
            <CountryPicker id={id} selected={countries} onChange={setCountries} />
          ) : (
            <Input
              id={id}
              className="w-full max-sm:min-h-11"
              value={value}
              maxLength={200}
              placeholder={question.placeholder}
              onChange={(event) => setValue(event.target.value)}
            />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            size="sm"
            className="max-sm:min-h-11"
            loading={busy}
            disabled={!answer.trim()}
          >
            Save
          </Button>
          <Button
            type="button"
            size="sm"
            variant="quiet"
            className="max-sm:min-h-11"
            onClick={onSkip}
          >
            {question.skip}
          </Button>
        </div>
      </form>
    </li>
  );
}

/** Up to three things the saved product does not say yet, answered in place. */
export function ThreeAnswers({ target }: { target: ProductRef }) {
  const product = useFounderProduct(target);
  const [skipped, setSkipped] = useState(() => readSkipped(target.productId));
  const { run, error } = useAction();
  if (product.status !== "ready") return null;
  const intent = product.data;
  const questions = openQuestions(intent, new Set(skipped));
  if (questions.length === 0) return null;

  function skip(id: string) {
    const next = [...skipped, id];
    setSkipped(next);
    try {
      localStorage.setItem(storageKey(target.productId), JSON.stringify(next));
    } catch {
      // Private browsing: the question comes back next visit, which is harmless.
    }
  }

  return (
    <section aria-labelledby="three-answers">
      <h2 id="three-answers" className="mb-3 text-[15px] text-ink">
        {questions.length === 3
          ? "Three answers that would help most"
          : "Answers that would help most"}
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {questions.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            onSkip={() => skip(question.id)}
            onSave={(value) => {
              const next = withAnswer(intent, question.id, value);
              return next ? run(() => saveFounderProduct(target, next)) : Promise.resolve(false);
            }}
          />
        ))}
      </ul>
      {error ? (
        <Notice boxed className="mt-3">
          {error}
        </Notice>
      ) : null}
    </section>
  );
}
