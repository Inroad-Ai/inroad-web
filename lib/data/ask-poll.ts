import { isSessionEnded } from "@/lib/load-failure";

export interface AskPollOptions<T> {
  /** True while the answer is still being built, so it is asked again. */
  pending: (answer: T) => boolean;
  onAnswer: (answer: T) => void;
  /** Called once, when it gives up. */
  onFail: (message: string) => void;
  signal: AbortSignal;
  intervalMs?: number;
  /** Consecutive failed asks before giving up. */
  maxFailures?: number;
  maxDelayMs?: number;
  wait?: (ms: number, signal: AbortSignal) => Promise<void>;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  });
}

/**
 * Asks until the answer is no longer pending. A failed ask is tried again after
 * a longer wait each time (doubling, capped), and it gives up only after
 * `maxFailures` in a row, or at once when the session has ended.
 */
export async function pollAsk<T>(
  ask: () => Promise<T>,
  {
    pending,
    onAnswer,
    onFail,
    signal,
    intervalMs = 4_000,
    maxFailures = 4,
    maxDelayMs = 30_000,
    wait = sleep,
  }: AskPollOptions<T>,
): Promise<void> {
  let failures = 0;
  while (!signal.aborted) {
    let delay = intervalMs;
    try {
      const answer = await ask();
      if (signal.aborted) return;
      failures = 0;
      onAnswer(answer);
      if (!pending(answer)) return;
    } catch (caught) {
      if (signal.aborted) return;
      const message = caught instanceof Error ? caught.message : "Something went wrong.";
      failures += 1;
      if (failures >= maxFailures || isSessionEnded(message)) {
        onFail(message);
        return;
      }
      delay = Math.min(intervalMs * 2 ** failures, maxDelayMs);
    }
    await wait(delay, signal);
  }
}
