import { useCallback, useEffect, useState } from "react";

/** Reads a text out with the browser's own voice. `supported` is false where
 * the browser has none, and until the page is up. */
export function useReadAloud(text: string | null) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => setSupported("speechSynthesis" in window), []);

  const stop = useCallback(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  // A changed text or a closed page ends the reading.
  useEffect(() => stop, [text, stop]);

  const speak = useCallback(() => {
    if (!text) return;
    window.speechSynthesis.cancel();
    const words = new SpeechSynthesisUtterance(text);
    words.onend = () => setSpeaking(false);
    words.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(words);
  }, [text]);

  return { supported, speaking, speak, stop };
}
