/** Talk to Introlee with the browser's own speech recognition. No Introlee service
 * hears the sound; only the words come back. */

export interface SpeechResult {
  isFinal: boolean;
  0: { transcript: string };
}

export interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<SpeechResult> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type RecognitionClass = new () => Recognition;

/** Null when this browser cannot turn speech into words. */
export function recognitionClass(scope: unknown): RecognitionClass | null {
  const found = scope as {
    SpeechRecognition?: RecognitionClass;
    webkitSpeechRecognition?: RecognitionClass;
  } | null;
  return found?.SpeechRecognition ?? found?.webkitSpeechRecognition ?? null;
}

export const joinWords = (...parts: string[]) =>
  parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");

/** Everything heard in one listening session, settled words and the ones still forming. */
export function heardWords(results: ArrayLike<SpeechResult>): string {
  return joinWords(...Array.from(results, (result) => result[0].transcript));
}

/** What to tell the person, or null when listening can simply go on (silence). */
export function speechError(code: string): string | null {
  if (code === "no-speech" || code === "aborted") return null;
  if (code === "not-allowed" || code === "service-not-allowed") {
    return "Allow the microphone for this site in your browser, then try again.";
  }
  if (code === "audio-capture") return "No microphone was found.";
  if (code === "network") return "Your browser could not reach its speech service. Try typing.";
  return "Your browser stopped listening. Try again, or type it.";
}
