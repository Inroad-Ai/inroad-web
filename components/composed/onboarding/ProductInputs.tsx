"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { useSpeechInput, useSpeechSupported } from "@/hooks/useSpeechInput";
import { joinWords } from "@/lib/ask/speech";
import { readFileAboutProduct } from "@/lib/data/founder";
import type { FirstProduct } from "@/lib/founder/first-product";
import { answersFromFile, PRODUCT_FILE_ACCEPT, productFileError } from "@/lib/founder/product-file";

/** The other two ways to say what you sell: talk, or add a file. */
export function ProductInputs({
  answers,
  onChange,
  children,
}: {
  answers: FirstProduct;
  onChange: (next: Partial<FirstProduct>) => void;
  /** Buttons at the end of the row. */
  children?: ReactNode;
}) {
  const speech = useSpeechSupported();
  const { listening, words, error: speechProblem, listen, pause, reset } = useSpeechInput();
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  // What was in the box before talking started.
  const before = useRef("");
  // The newest props, for a file that finishes reading after more typing: a caller's
  // onChange may hold the answers it was made with.
  const latest = useRef({ answers, onChange });
  useEffect(() => {
    latest.current = { answers, onChange };
  });

  useEffect(() => {
    if (words) onChange({ hasSite: false, oneLiner: joinWords(before.current, words) });
    // Only new words should write; onChange is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);

  function talk() {
    if (listening) return pause();
    // With a website the sentence is hidden and only prefilled, so talking starts fresh.
    before.current = answers.hasSite ? "" : answers.oneLiner;
    reset();
    onChange({ hasSite: false });
    listen();
  }

  async function add(file: File) {
    const refused = productFileError(file);
    setProblem(refused);
    if (refused) return;
    setReading(true);
    try {
      const read = await readFileAboutProduct(file);
      const now = latest.current;
      now.onChange(answersFromFile(now.answers, read.product, file.name));
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
    } finally {
      setReading(false);
    }
  }

  return (
    <div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {speech ? (
          <Button
            type="button"
            size="sm"
            variant="quiet"
            className="max-sm:h-11"
            aria-label={listening ? "Stop listening" : "Say what your product does"}
            aria-pressed={listening}
            onClick={talk}
          >
            <Ic n={listening ? "check" : "mic"} size="s" />
          </Button>
        ) : null}
        <input
          ref={input}
          type="file"
          accept={PRODUCT_FILE_ACCEPT}
          aria-label="Add a file about your product"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void add(file);
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="quiet"
          className="max-sm:h-11"
          icon={<Ic n="file" />}
          loading={reading}
          onClick={() => input.current?.click()}
        >
          Add a file
        </Button>
        {children}
      </div>
      <p role="status" className="mt-2 text-sm text-ink-muted">
        {listening
          ? "Listening. Say what your product does, then press the tick. Your browser turns it into words."
          : reading
            ? "Reading your file."
            : answers.file
              ? `Read ${answers.file.filename}: ${answers.name}. ${answers.oneLiner}`
              : ""}
      </p>
      {problem || speechProblem ? (
        <p role="alert" className="text-sm font-sans-semibold text-error">
          {problem ?? speechProblem}
        </p>
      ) : null}
    </div>
  );
}
