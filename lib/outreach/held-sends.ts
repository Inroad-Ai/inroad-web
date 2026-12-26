/** Undo for a send. Gmail cannot take an email back, so an approved one is held
 * here for a few seconds before it leaves. Kept outside React so moving to
 * another screen neither loses nor cancels it; closing the tab drops it
 * unsent, which is the safe way to fail. */

export const UNDO_MS = 10_000;
const SENT_NOTE_MS = 6_000;

export interface HeldSend {
  key: string;
  /** "Sending to sam@acme.com", while there is still time to stop it. */
  waiting: string;
  /** Said once it has gone. */
  done: string;
  status: "holding" | "sending" | "sent" | "failed";
  /** When it leaves. */
  at: number;
  error?: unknown;
}

let sends: readonly HeldSend[] = [];
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

function set(next: readonly HeldSend[]) {
  sends = next;
  listeners.forEach((listener) => listener());
}

const update = (key: string, patch: Partial<HeldSend>) =>
  set(sends.map((s) => (s.key === key ? { ...s, ...patch } : s)));

export const heldSends = () => sends;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Holds a send, then runs it. False when this one is already held or going,
 * so pressing twice cannot send twice. */
export function holdSend({
  key,
  waiting,
  done,
  run,
}: Pick<HeldSend, "key" | "waiting" | "done"> & { run: () => Promise<unknown> }): boolean {
  if (timers.has(key) || sends.some((s) => s.key === key && s.status === "sending")) return false;
  set([
    ...sends.filter((s) => s.key !== key),
    { key, waiting, done, status: "holding", at: Date.now() + UNDO_MS },
  ]);
  timers.set(
    key,
    setTimeout(async () => {
      timers.delete(key);
      update(key, { status: "sending" });
      try {
        await run();
        update(key, { status: "sent" });
        setTimeout(() => {
          if (sends.some((s) => s.key === key && s.status === "sent")) dropSend(key);
        }, SENT_NOTE_MS);
      } catch (error) {
        update(key, { status: "failed", error });
      }
    }, UNDO_MS),
  );
  return true;
}

/** Takes a held send back, or clears one that has finished. */
export function dropSend(key: string): void {
  const found = sends.find((s) => s.key === key);
  if (!found || found.status === "sending") return;
  clearTimeout(timers.get(key));
  timers.delete(key);
  set(sends.filter((s) => s.key !== key));
}
