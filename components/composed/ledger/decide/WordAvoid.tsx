"use client";

import { showToast } from "@/lib/ledger/ui-store";
import { changeWords } from "@/lib/ledger/words-store";
import type { PipelineKey } from "@/lib/ledger/types";
import type { Words } from "@/lib/ledger/words-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

const SAMPLE: Record<PipelineKey, string> = {
  find: "weakest",
  job: "passionate",
  meet: "quick chat",
  map: "disrupt",
};

const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export function WordAvoid({ words }: { words: Words }) {
  const { pipeline } = usePipeline();
  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const word = field(form, "word");
    if (!word) return;
    const rest = words.avoid.filter((entry) => entry.word.toLowerCase() !== word.toLowerCase());
    changeWords(
      pipeline,
      { avoid: [...rest, { word, instead: field(form, "instead") }] },
      `Never says: ${word}`,
    );
    event.currentTarget.reset();
  };
  const allow = (word: string) =>
    showToast(
      `We may say "${word}" again`,
      changeWords(
        pipeline,
        { avoid: words.avoid.filter((entry) => entry.word !== word) },
        `May say again: ${word}`,
      ),
    );
  return (
    <Section title="Words to avoid">
      {words.avoid.length ? (
        <div className="cks">
          {words.avoid.map(({ word, instead }) => (
            <span key={word} className="ck on">
              {instead ? `${word}, say ${instead}` : word}
              <button type="button" aria-label={`Allow ${word}`} onClick={() => allow(word)}>
                <Icon name="x" size={13} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <form className="wav" onSubmit={add}>
        <label>
          Never say
          <input
            className="in"
            type="text"
            name="word"
            required
            autoComplete="off"
            placeholder={SAMPLE[pipeline]}
          />
        </label>
        <label>
          Say this instead
          <input
            className="in"
            type="text"
            name="instead"
            autoComplete="off"
            placeholder="Leave empty to cut it"
          />
        </label>
        <Button type="submit">Add the word</Button>
      </form>
    </Section>
  );
}
