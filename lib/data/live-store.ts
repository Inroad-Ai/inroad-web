/** What the live reads share: one request for everyone asking the same thing at once, and
 * the last answer, so a page that was open before shows at once while it is read again.
 * Held in memory only and only for the person who was signed in when it was read. */

interface Flight {
  owner: string | null;
  promise: Promise<unknown>;
  controller: AbortController;
  users: number;
}

const flights = new Map<string, Flight>();
const answers = new Map<string, { owner: string; data: unknown; at: number; writes: number }>();
/** The least recently read go first. */
const MOST_ANSWERS = 40;

/** Joins the request this same person already has on its way for `key`, or starts one. `leave` must be
 * called when the answer is no longer wanted; the last one to leave stops the request. */
export function join<T>(
  key: string,
  owner: string | null,
  start: (signal: AbortSignal) => Promise<T>,
): { answer: Promise<T>; leave: () => void } {
  let flight = flights.get(key);
  if (!flight || flight.owner !== owner) {
    const controller = new AbortController();
    flight = { owner, controller, users: 0, promise: start(controller.signal) };
    flights.set(key, flight);
  }
  const mine = flight;
  const land = () => {
    if (flights.get(key) === mine) flights.delete(key);
  };
  mine.promise.then(land, land);
  mine.users += 1;
  let left = false;
  return {
    answer: mine.promise as Promise<T>,
    leave: () => {
      if (left) return;
      left = true;
      mine.users -= 1;
      if (mine.users > 0) return;
      land();
      mine.controller.abort();
    },
  };
}

/** After this the next `join` asks again, even while an older request is on its way: that
 * one may have been answered before the change it has to show. */
export function forgetRequest(key: string): void {
  flights.delete(key);
}

/** About the person, whichever goal is open. */
const ACCOUNT_WIDE = new Set(["goals", "user", "mailbox"]);

let changes = 0;
let goalSwitches = 0;

/** Goes up at every change that could have touched `key`. An answer asked for before one must
 * not be kept after it. */
export function changeCount(key: string): number {
  return ACCOUNT_WIDE.has(key) ? changes : changes + goalSwitches;
}

let writes = 0;

/** Something is being saved, so no answer read before it is recent any more. Not every save
 * says what it changed. */
export function wrote(): void {
  writes += 1;
}

export function writeCount(): number {
  return writes;
}

/** `asked` is the `writeCount` from when the answer was asked for. */
export function keep(
  key: string,
  owner: string | null,
  data: unknown,
  asked: number = writes,
): void {
  answers.delete(key);
  // "Nothing there yet" is always read again: a goal without a search starts a paid one.
  if (!owner || data === null) return;
  answers.set(key, { owner, data, at: Date.now(), writes: asked });
  const oldest = answers.keys().next().value;
  if (answers.size > MOST_ANSWERS && oldest !== undefined) answers.delete(oldest);
}

/** The last answer, if it was read for this same person, and with `within` only if that was
 * at most so many milliseconds ago and nothing was saved since. */
export function lastAnswer<T>(
  key: string,
  owner: string | null,
  within?: number,
): { data: T } | null {
  const answer = answers.get(key);
  if (!answer || !owner || answer.owner !== owner) return null;
  const recent = (ms: number) => answer.writes === writes && Date.now() - answer.at <= ms;
  return within === undefined || recent(within) ? { data: answer.data as T } : null;
}

/** After a change nothing older may be joined under `prefix`, or shown anywhere: a message
 * that was sent shows on the board, in the menu and in the report too. */
export function forget(prefix: string): void {
  changes += 1;
  answers.clear();
  forgetRequests(prefix);
}

/** Nothing changed here, it is only time to ask again: the last answers may still show. */
export function forgetRequests(prefix: string): void {
  for (const key of [...flights.keys()]) if (key.startsWith(prefix)) flights.delete(key);
}

/** Another goal was opened: what was read for the last one may not be joined or shown. Says
 * which keys that is, for everyone who shows one to read again. */
export function forgetGoal(): (key: string) => boolean {
  goalSwitches += 1;
  const ofGoal = (key: string) => !ACCOUNT_WIDE.has(key);
  for (const key of [...answers.keys()]) if (ofGoal(key)) answers.delete(key);
  for (const key of [...flights.keys()]) if (ofGoal(key)) flights.delete(key);
  return ofGoal;
}

export function forgetEverything(): void {
  forget("");
}
