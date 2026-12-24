import { GATED_PREFIXES } from "@/lib/auth-native/gated-routes";
import { readStorage, removeStorage, writeStorage } from "@/lib/browser-storage";

const KEY = "inroad:return-to";
const MAX_LENGTH = 300;
const ORIGIN = "https://inroad.invalid";

/** Why the visitor is being asked to sign in, by the page they were heading to. */
const REASONS: readonly (readonly [string, string])[] = [
  ["/contacts", "Sign in to see your people."],
  ["/people", "Sign in to see your people."],
  ["/companies", "Sign in to see your companies."],
  ["/messages", "Sign in to see your messages."],
  ["/opportunities", "Sign in to see your opportunities."],
];

/**
 * A same-site path inside the signed-in app, or null. Anything else (another site,
 * a protocol-relative link, a public page, odd characters) is dropped, so a crafted
 * `next` value can never send someone off Inroad after they sign in.
 */
export function safeReturnPath(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_LENGTH) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || /[\\\u0000-\u001f]/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw, ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== ORIGIN) return null;
  const gated = GATED_PREFIXES.some(
    (prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`),
  );
  return gated ? `${url.pathname}${url.search}` : null;
}

/** The sentence shown above the sign-in form, or null when there is no page to name. */
export function signInReason(returnTo: string | null): string | null {
  if (!returnTo) return null;
  const hit = REASONS.find(([prefix]) => returnTo === prefix || returnTo.startsWith(`${prefix}/`));
  return hit ? hit[1] : "Sign in to continue.";
}

/** Setup still comes first for someone with no profile; otherwise go back where they were. */
export function destinationAfterSignIn(postAuthPath: string, returnTo: string | null): string {
  return returnTo && postAuthPath === "/overview" ? returnTo : postAuthPath;
}

export function rememberReturnPath(path: string | null): void {
  if (path) writeStorage(KEY, path);
  else removeStorage(KEY);
}

/** Reads the remembered path once and forgets it. */
export function takeReturnPath(): string | null {
  const path = safeReturnPath(readStorage(KEY));
  removeStorage(KEY);
  return path;
}
