"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface HeardList {
  readonly length: number;
  readonly [index: number]: {
    readonly isFinal: boolean;
    readonly [index: number]: { transcript: string };
  };
}
interface Recognizer {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: HeardList }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => Recognizer;
    webkitSpeechRecognition?: new () => Recognizer;
  }
}

/** "off" means this browser or this computer gives us no microphone. */
export type ListenState = "idle" | "listening" | "off";

/** Turns speech into words with the browser's own speech recognition. */
export function useListen(onDone: (words: string) => void) {
  const [state, setState] = useState<ListenState>("idle");
  const [words, setWords] = useState("");
  const active = useRef<Recognizer | null>(null);
  const heard = useRef("");
  /** What was said before a pause. */
  const before = useRef("");
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(
    () => () => {
      const recognizer = active.current;
      active.current = null;
      recognizer?.abort();
    },
    [],
  );

  const listen = useCallback(() => {
    if (active.current) return;
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      setState("off");
      return;
    }
    const recognizer = new Recognition();
    let failed = false;
    recognizer.lang = "en-US";
    recognizer.continuous = true;
    recognizer.interimResults = true;
    recognizer.onresult = ({ results }) => {
      let text = "";
      for (let index = 0; index < results.length; index += 1) {
        text += results[index]?.[0]?.transcript ?? "";
      }
      heard.current = `${before.current} ${text}`.trim();
      setWords(heard.current);
    };
    recognizer.onerror = ({ error }) => {
      if (error === "no-speech" || error === "aborted") return;
      failed = true;
      setState("off");
    };
    recognizer.onend = () => {
      if (active.current !== recognizer) return;
      active.current = null;
      if (failed) return;
      setState("idle");
      if (heard.current) done.current(heard.current);
    };
    active.current = recognizer;
    try {
      recognizer.start();
      setState("listening");
    } catch {
      active.current = null;
      setState("off");
    }
  }, []);

  const start = useCallback(() => {
    before.current = "";
    heard.current = "";
    setWords("");
    listen();
  }, [listen]);

  /** Goes on after a pause and keeps the words from before it. */
  const resume = useCallback(() => {
    before.current = heard.current;
    listen();
  }, [listen]);

  /** Ends the sentence and hands it over. */
  const stop = useCallback(() => {
    if (active.current) active.current.stop();
    else if (heard.current) done.current(heard.current);
  }, []);
  const pause = useCallback(() => {
    const recognizer = active.current;
    active.current = null;
    recognizer?.abort();
    setState("idle");
  }, []);
  return { state, words, start, resume, pause, stop };
}
