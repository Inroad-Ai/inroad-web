"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Heard {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}
interface Listener {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart?: (() => void) | null;
  onresult: ((event: Heard) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}

function browserListener(): (new () => Listener) | null {
  const found =
    Reflect.get(window, "SpeechRecognition") ?? Reflect.get(window, "webkitSpeechRecognition");
  return typeof found === "function" ? found : null;
}

export type VoicePhase = "idle" | "asking" | "listening" | "heard" | "quiet" | "blocked";

export interface Voice {
  phase: VoicePhase;
  /** Words we are sure of, and the last ones that may still change. */
  words: string;
  maybe: string;
  /** True when the words come from our example, because this browser cannot listen. */
  example: boolean;
}

const IDLE: Voice = { phase: "idle", words: "", maybe: "", example: false };
const WORD_EVERY = 170;

export const exampleVoice = (script: string): Voice => {
  const cut = script.replace(/[.?]$/, "").lastIndexOf(" ");
  return {
    phase: "listening",
    words: script.slice(0, cut),
    maybe: script.slice(cut + 1),
    example: true,
  };
};

/** Turns speech into words with the browser. Shows an example being spoken when it cannot. */
export function useDictation(script: string, first: Voice = IDLE) {
  const [voice, setVoice] = useState<Voice>(first);
  const listener = useRef<Listener | null>(null);
  const timer = useRef(0);

  const quit = useCallback(() => {
    window.clearInterval(timer.current);
    const active = listener.current;
    listener.current = null;
    active?.abort();
  }, []);
  useEffect(() => quit, [quit]);

  const playExample = useCallback(() => {
    const all = script.split(" ");
    let count = 0;
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      count += 1;
      const done = count > all.length;
      setVoice({
        phase: done ? "heard" : "listening",
        words: all.slice(0, done ? count : count - 1).join(" "),
        maybe: done ? "" : (all[count - 1] ?? ""),
        example: true,
      });
      if (done) window.clearInterval(timer.current);
    }, WORD_EVERY);
    setVoice({ phase: "listening", words: "", maybe: "", example: true });
  }, [script]);

  const start = useCallback(() => {
    quit();
    const Make = browserListener();
    if (!Make) {
      playExample();
      return;
    }
    const next = new Make();
    listener.current = next;
    next.continuous = true;
    next.interimResults = true;
    next.lang = navigator.language || "en-US";
    next.onstart = () => setVoice({ ...IDLE, phase: "listening" });
    next.onresult = ({ results }) => {
      const parts = Array.from(results);
      const say = (final: boolean) =>
        parts
          .filter((part) => part.isFinal === final)
          .map((part) => part[0]?.transcript.trim() ?? "")
          .join(" ")
          .trim();
      setVoice({ phase: "listening", words: say(true), maybe: say(false), example: false });
    };
    next.onerror = ({ error }) => {
      if (listener.current !== next) return;
      if (error === "aborted" || error === "no-speech") return;
      listener.current = null;
      if (error === "not-allowed" || error === "audio-capture")
        setVoice({ ...IDLE, phase: "blocked" });
      else playExample();
    };
    next.onend = () => {
      if (listener.current !== next) return;
      listener.current = null;
      setVoice((now) =>
        now.words || now.maybe
          ? { ...now, phase: "heard", words: `${now.words} ${now.maybe}`.trim(), maybe: "" }
          : { ...IDLE, phase: "quiet" },
      );
    };
    setVoice({ ...IDLE, phase: "asking" });
    try {
      next.start();
    } catch {
      listener.current = null;
      playExample();
    }
  }, [playExample, quit]);

  const cancel = useCallback(() => {
    quit();
    setVoice(IDLE);
  }, [quit]);

  /** Ends listening and gives back everything that was heard. */
  const take = useCallback(() => {
    quit();
    setVoice(IDLE);
    return `${voice.words} ${voice.maybe}`.trim();
  }, [quit, voice.words, voice.maybe]);

  const open = voice.phase === "asking" || voice.phase === "listening" || voice.phase === "heard";
  return { voice, open, start, cancel, take };
}

export const voiceStatus = ({ phase, example }: Voice): string => {
  if (phase === "asking") return "Allow the microphone, then speak";
  if (example) return "This browser cannot listen, so this is an example";
  return phase === "heard"
    ? "Is this what you said?"
    : "Listening. We keep the words, not the sound.";
};
