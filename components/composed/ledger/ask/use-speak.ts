"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Reads text out loud with the voice of the browser. */
export function useSpeak() {
  const [speaking, setSpeaking] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const stop = useCallback(() => {
    current.current = null;
    setSpeaking(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  useEffect(() => stop, [stop]);

  /** Returns false when this browser has no voice. */
  const speak = useCallback((text: string): boolean => {
    if (!("speechSynthesis" in window)) return false;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-US";
    line.rate = 0.95;
    const end = () => {
      if (current.current === line) setSpeaking(false);
    };
    line.onend = end;
    line.onerror = end;
    current.current = line;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(line);
    setSpeaking(true);
    return true;
  }, []);
  return { speaking, speak, stop };
}
