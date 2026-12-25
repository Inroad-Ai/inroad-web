"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const WORD_TIME = 170;

/**
 * Writes an example into a field word by word, for a browser that gives us no microphone.
 */
export function useDictation(sentence: string, onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const timer = useRef(0);

  const stop = useCallback(() => {
    window.clearInterval(timer.current);
    setListening(false);
  }, []);

  const toggle = useCallback(() => {
    if (listening) {
      stop();
      return;
    }
    const words = sentence.split(" ");
    let heard = 0;
    setListening(true);
    onText("");
    timer.current = window.setInterval(() => {
      heard += 1;
      onText(words.slice(0, heard).join(" "));
      if (heard === words.length) stop();
    }, WORD_TIME);
  }, [listening, sentence, onText, stop]);

  useEffect(() => () => window.clearInterval(timer.current), []);

  return { listening, toggle };
}
