/** True when a load failed because the session ended, so signing in again is the way forward.
 * The screens each word that message a little differently, but all say "session expired". */
export function isSessionEnded(message: string): boolean {
  return /session expired/i.test(message);
}
