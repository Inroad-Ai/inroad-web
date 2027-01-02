"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Logo } from "@/components/ui/Logo";
import { useSpeechInput } from "@/hooks/useSpeechInput";
import { askErrorMessage } from "@/lib/ask/live";
import type { AskAnswer } from "@/lib/ask/types";
import { safeHref } from "@/lib/safe-href";

const answerText = (answer: AskAnswer) =>
  answer.blocks
    .flatMap((block) => (block.kind === "text" ? [block.text.replace(/[*_`#]/g, "")] : []))
    .join(" ")
    .trim();

/** The blue ball with rings; it pulses while Introlee listens or talks. */
function Orb({ active }: { active: boolean }) {
  return (
    <div aria-hidden className="grid shrink-0 place-items-center">
      <div className="grid place-items-center rounded-full border border-accent/10 p-4">
        <div className="grid place-items-center rounded-full border border-accent/20 p-4">
          <div
            className={`h-28 w-28 rounded-full bg-gradient-to-br from-accent-subtle to-accent shadow-pop sm:h-36 sm:w-36 ${
              active ? "animate-pulse" : ""
            }`}
          />
        </div>
      </div>
    </div>
  );
}

/** Talk to Introlee: listens, sends the words as a question, then reads the answer out. */
export function TalkView({
  answer,
  busy,
  onAsk,
  onClose,
}: {
  /** The answer to the question asked by voice, once it has started. */
  answer: AskAnswer | null;
  busy: boolean;
  onAsk: (question: string) => void;
  onClose: () => void;
}) {
  const { listening, words, error, listen, pause, reset } = useSpeechInput();
  const [asked, setAsked] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);
  const spoken = useRef(false);

  useEffect(() => {
    listen();
    return () => window.speechSynthesis?.cancel();
  }, [listen]);

  const text = asked && answer ? answerText(answer) : "";
  const done = asked !== null && !busy;

  useEffect(() => {
    if (!done || !text || spoken.current || !window.speechSynthesis) return;
    spoken.current = true;
    const speech = new SpeechSynthesisUtterance(text);
    speech.onend = () => setTalking(false);
    speech.onerror = () => setTalking(false);
    setTalking(true);
    window.speechSynthesis.speak(speech);
  }, [done, text]);

  function send() {
    const question = words.trim();
    if (!question) return;
    pause();
    spoken.current = false;
    setAsked(question);
    onAsk(question);
  }

  function again() {
    window.speechSynthesis?.cancel();
    setTalking(false);
    setAsked(null);
    reset();
    listen();
  }

  const first = asked
    ? answer?.blocks.flatMap((block) => (block.kind === "items" ? block.items : []))[0]
    : undefined;
  const href = first ? safeHref(first.href) : null;
  const needsYes = asked !== null && answer?.blocks.some((block) => block.kind === "confirm");

  const state = asked
    ? busy
      ? "Introlee is thinking"
      : talking
        ? "Introlee is talking"
        : "Introlee answered"
    : listening
      ? "Listening"
      : "On hold";

  return (
    <div className="absolute inset-0 z-10 flex flex-col bg-gradient-to-b from-surface via-accent-subtle to-surface">
      <header className="flex shrink-0 items-center gap-3 px-4 py-3">
        <Logo variant="mark" size="sm" />
        <p className="text-sm text-ink-muted">Introlee reads your pipeline</p>
        <button
          type="button"
          aria-label="Close talk"
          className="ml-auto grid h-11 w-11 place-items-center rounded-sm text-ink-muted hover:text-ink"
          onClick={onClose}
        >
          <Ic n="x" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center gap-5 overflow-y-auto px-5 py-4 text-center">
        <p className="mt-auto max-w-lg text-balance text-xl font-sans-semibold text-ink">
          {asked ?? (words || "Say what you need")}
        </p>
        <Orb active={listening || talking || (asked !== null && busy)} />
        <div role="status">
          <p className="text-sm font-sans-semibold text-accent">{state}</p>
          {asked ? null : (
            <p className="mt-1 text-base text-ink-muted">
              {error ?? (listening ? "Go on, I am writing it down." : "Press Listen to go on.")}
            </p>
          )}
        </div>
        {asked && answer?.error ? (
          <p className="max-w-lg text-base text-ink-muted">{askErrorMessage(answer.error)}</p>
        ) : null}
        {text ? <p className="max-w-lg text-base text-ink">{text}</p> : null}
        {first ? (
          <a
            href={href ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-auto block w-full max-w-sm rounded-card border border-accent-line bg-surface px-4 py-3 text-left shadow-sm"
          >
            <span className="block text-sm font-sans-semibold text-ink">{first.title}</span>
            <span className="block text-xs text-ink-muted">{first.sub}</span>
          </a>
        ) : (
          <div className="mb-auto" />
        )}
        {needsYes && !busy ? (
          <p className="text-sm text-ink">
            Something needs your yes. Open the full answer to see it.
          </p>
        ) : null}
      </div>

      <footer className="shrink-0 px-4 pb-4">
        <div className="flex flex-wrap justify-center gap-3">
          {asked ? (
            <>
              {talking ? (
                <Button
                  variant="quiet"
                  className="max-sm:h-11"
                  onClick={() => {
                    window.speechSynthesis.cancel();
                    setTalking(false);
                  }}
                >
                  Stop talking
                </Button>
              ) : (
                <Button
                  variant="quiet"
                  className="max-sm:h-11"
                  icon={<Ic n="mic" size="s" />}
                  disabled={busy}
                  onClick={again}
                >
                  Talk again
                </Button>
              )}
              <Button className="max-sm:h-11" onClick={onClose}>
                Read the full answer
              </Button>
            </>
          ) : (
            <>
              <Button variant="quiet" className="max-sm:h-11" onClick={listening ? pause : listen}>
                {listening ? "Hold on" : "Listen"}
              </Button>
              <Button
                className="max-sm:h-11"
                icon={<Ic n="check" size="s" />}
                disabled={!words.trim() || busy}
                onClick={send}
              >
                That is all
              </Button>
              <Button variant="quiet" className="max-sm:h-11" onClick={onClose}>
                Close
              </Button>
            </>
          )}
        </div>
        <p className="mt-3 text-center text-xs text-ink-muted">
          We keep the words, not the sound. Your browser does the listening. Nothing is sent by
          voice alone.
        </p>
      </footer>
    </div>
  );
}
