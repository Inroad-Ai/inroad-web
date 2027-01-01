"use client";

import { useEffect, useRef, useState } from "react";

import { Chip } from "@/components/ui/Chip";
import { Ic } from "@/components/ui/kit";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { useSpeechInput, useSpeechSupported } from "@/hooks/useSpeechInput";
import { joinWords } from "@/lib/ask/speech";
import { readFileAboutProduct } from "@/lib/data/founder";
import type { FirstProduct } from "@/lib/founder/first-product";
import { answersFromFile, PRODUCT_FILE_ACCEPT, productFileError } from "@/lib/founder/product-file";

const WAY = "min-h-9 gap-1.5";

/** The four ways to say what you sell: a website, typing, talking, or a file. Each is its
 * own choice and stays on screen, so picking one by mistake is undone with one tap. */
export function ProductInputs({
  answers,
  onChange,
}: {
  answers: FirstProduct;
  onChange: (next: Partial<FirstProduct>) => void;
}) {
  const speech = useSpeechSupported();
  const { listening, words, error: speechProblem, listen, pause, reset } = useSpeechInput();
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // A refused microphone is old news once the person picks another way.
  const [heardProblem, setHeardProblem] = useState(false);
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
    // The typing form opens only once there are words to show, so a microphone the
    // browser refuses leaves the person where they were.
    if (words) onChange({ hasSite: false, oneLiner: joinWords(before.current, words) });
    // Only new words should write; onChange is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);

  function show(hasSite: boolean) {
    if (listening) pause();
    setProblem(null);
    setHeardProblem(false);
    onChange({ hasSite });
  }

  function talk() {
    if (listening) return pause();
    // With a website the sentence is hidden and only prefilled, so talking starts fresh.
    before.current = answers.hasSite ? "" : answers.oneLiner;
    setProblem(null);
    setHeardProblem(true);
    reset();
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

  const status = listening
    ? "Listening. Say what your product does, then press Speak again to stop. Your browser turns it into words."
    : answers.file && !reading
      ? `Read ${answers.file.filename}: ${answers.name}. ${answers.oneLiner}`
      : "";

  const said = problem ?? (heardProblem ? speechProblem : null);

  return (
    <div className="mb-4">
      <div
        role="group"
        aria-label="How to tell us about your product"
        className="flex flex-wrap gap-2"
      >
        <Chip selected={answers.hasSite && !listening} className={WAY} onClick={() => show(true)}>
          <Ic n="globe" size="s" />
          Website
        </Chip>
        <Chip selected={!answers.hasSite && !listening} className={WAY} onClick={() => show(false)}>
          <Ic n="pen" size="s" />
          Type
        </Chip>
        {speech ? (
          <Chip
            selected={listening}
            className={WAY}
            aria-label={listening ? "Stop listening" : "Speak: say what your product does"}
            onClick={talk}
          >
            <Ic n={listening ? "stop" : "mic"} size="s" />
            {listening ? "Stop" : "Speak"}
          </Chip>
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
        <Chip
          aria-pressed={undefined}
          className={WAY}
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          <Ic n="file" size="s" />
          Add a file
        </Chip>
      </div>
      <p role="status" className={status ? "mt-2 text-sm text-ink-muted" : "sr-only"}>
        {status}
      </p>
      {reading ? (
        <div className="mt-2">
          <PipelineLoader variant="inline" heading="Reading your file" />
        </div>
      ) : null}
      {said ? (
        <p role="alert" className="mt-2 text-sm font-sans-semibold text-error">
          {said}
        </p>
      ) : null}
    </div>
  );
}
