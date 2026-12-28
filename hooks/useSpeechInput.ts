"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import {
  heardWords,
  joinWords,
  recognitionClass,
  speechError,
  type Recognition,
} from "@/lib/ask/speech";

const never = () => () => undefined;

/** False on the server and in browsers without speech recognition. */
export function useSpeechSupported(): boolean {
  return useSyncExternalStore(
    never,
    () => recognitionClass(window) !== null,
    () => false,
  );
}

export function useSpeechInput() {
  const [listening, setListening] = useState(false);
  const [words, setWords] = useState("");
  const [error, setError] = useState<string | null>(null);
  const current = useRef<Recognition | null>(null);
  // Words from earlier sessions: a browser ends a session after a pause.
  const kept = useRef("");
  const latest = useRef("");

  const halt = useCallback(() => {
    const recognition = current.current;
    current.current = null;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
    }
    kept.current = latest.current;
    setListening(false);
  }, []);

  const listen = useCallback(() => {
    const Speech = recognitionClass(window);
    if (!Speech || current.current) return;
    const recognition = new Speech();
    recognition.lang = navigator.language || "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      latest.current = joinWords(kept.current, heardWords(event.results));
      setWords(latest.current);
    };
    recognition.onerror = (event) => {
      const message = speechError(event.error);
      if (!message) return;
      setError(message);
      halt();
    };
    recognition.onend = () => {
      if (current.current !== recognition) return;
      kept.current = latest.current;
      try {
        recognition.start();
      } catch {
        // The browser would not start again: the words so far stay on screen.
        halt();
      }
    };
    current.current = recognition;
    setError(null);
    try {
      recognition.start();
      setListening(true);
    } catch {
      current.current = null;
      setError("Your browser could not start listening. Try again, or type it.");
    }
  }, [halt]);

  const reset = useCallback(() => {
    halt();
    kept.current = "";
    latest.current = "";
    setWords("");
  }, [halt]);

  useEffect(() => halt, [halt]);

  return { listening, words, error, listen, pause: halt, reset };
}
