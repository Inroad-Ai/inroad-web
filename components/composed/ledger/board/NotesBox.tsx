"use client";

import { copyText } from "@/lib/ledger/own-files";
import { showToast } from "@/lib/ledger/ui-store";

import { SayButton } from "../daily/SayButton";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

interface NotesBoxProps {
  text: string;
  sample: string;
  focus: boolean;
  onText: (text: string) => void;
  onClose: () => void;
}

/** Notes that are saved with every letter. */
export function NotesBox({ text, sample, focus, onText, onClose }: NotesBoxProps) {
  const copy = async () =>
    showToast((await copyText(text)) ? "Copied" : "Your browser does not let us copy");
  return (
    <Section
      title="Your notes"
      className="ntb"
      side={<small>{text ? "Saved" : "Saved as you type"}</small>}
    >
      <textarea
        className="mtx"
        aria-label="Your notes"
        autoFocus={focus}
        placeholder="Type, or say it"
        rows={5}
        value={text}
        onChange={(event) => onText(event.target.value)}
      />
      <div className="rw">
        <SayButton sample={sample} onText={onText} />
        <span className="gx" />
        {text ? (
          <>
            <Button small icon="copy" onClick={copy}>
              Copy
            </Button>
            <Button small onClick={() => onText("")}>
              Clear
            </Button>
          </>
        ) : null}
        <Button small onClick={onClose}>
          {text ? "Done" : "Close"}
        </Button>
      </div>
    </Section>
  );
}
