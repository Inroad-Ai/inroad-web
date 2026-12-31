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
const answers = new Map<string, { owner: string; data: unknown }>();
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

let changes = 0;

/** Goes up at every change. An answer asked for before one must not be kept after it. */
export function changeCount(): number {
  return changes;
}

export function keep(key: string, owner: string | null, data: unknown): void {
  answers.delete(key);
  // "Nothing there yet" is always read again: a goal without a search starts a paid one.
  if (!owner || data === null) return;
  answers.set(key, { owner, data });
  const oldest = answers.keys().next().value;
  if (answers.size > MOST_ANSWERS && oldest !== undefined) answers.delete(oldest);
}

/** The last answer, if it was read for this same person. */
export function lastAnswer<T>(key: string, owner: string | null): { data: T } | null {
  const answer = answers.get(key);
  return answer && owner && answer.owner === owner ? { data: answer.data as T } : null;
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

export function forgetEverything(): void {
  forget("");
}
