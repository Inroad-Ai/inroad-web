"use client";

import { showToast } from "@/lib/ledger/ui-store";
import { changeWords } from "@/lib/ledger/words-store";
import type { Words } from "@/lib/ledger/words-store";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Section } from "../ui/Section";

export function WordTaught({ words }: { words: Words }) {
  const { pipeline } = usePipeline();
  const forget = (before: string) =>
    showToast(
      "Forgotten. We may write that way again",
      changeWords(
        pipeline,
        { taught: words.taught.filter((entry) => entry.before !== before) },
        `Forgot: ${before}`,
      ),
    );
  return (
    <Section title="What your changes taught us">
      {words.taught.length ? (
        <div className="bfl">
          {words.taught.map((entry) => (
            <div key={entry.before} className="bfx">
              <div>
                <p>
                  <s>{entry.before}</s>
                </p>
                <p className="nw">
                  <Icon name="check" size={15} />
                  {entry.after}
                </p>
                <small>{entry.note}</small>
              </div>
              <IconButton
                icon="x"
                label={`Forget this: ${entry.before}`}
                tip="Forget this"
                onClick={() => forget(entry.before)}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="mu">Nothing yet. Change a line in a draft and we learn from it.</p>
      )}
    </Section>
  );
}
