/** Browser-side storage and refresh for the auth token pair. Cookies, not
 * localStorage, so middleware and server layouts can read the same value
 * without a round trip.
 *
 * Not httpOnly: these are written from client-side JS, and a browser cannot
 * set an httpOnly cookie from document.cookie - only a server response's
 * Set-Cookie header can. Getting real httpOnly storage would mean routing
 * every auth call through a Next.js route handler instead of calling the
 * backend directly, which is a larger change than this is worth today.
 */

import { ApiError, logoutNative, refreshNative, type TokenPair } from "@/lib/api-client/client";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
} from "./constants";
import { forgetEverything } from "@/lib/data/live-store";

function setCookie(name: string, value: string, maxAgeSeconds: number): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function readCookie(name: string): string | null {
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function clearCookie(name: string): void {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function storeTokens(tokens: TokenPair): void {
  setCookie(ACCESS_TOKEN_COOKIE, tokens.access_token, ACCESS_TOKEN_TTL_SECONDS);
  setCookie(REFRESH_TOKEN_COOKIE, tokens.refresh_token, REFRESH_TOKEN_TTL_SECONDS);
}

export function clearTokens(): void {
  forgetEverything();
  clearCookie(ACCESS_TOKEN_COOKIE);
  clearCookie(REFRESH_TOKEN_COOKIE);
}

export function getAccessToken(): string | null {
  return readCookie(ACCESS_TOKEN_COOKIE);
}

export function getRefreshToken(): string | null {
  return readCookie(REFRESH_TOKEN_COOKIE);
}

/** Reads the exp claim without verifying the signature - fine here, this
 * is only used to decide whether it's worth trying to use the token this
 * browser already holds, not a security check. The backend (or, for
 * gated routes, the server-side verifier in ./verify.ts) is what actually
 * trusts or rejects it. */
function expiresWithin(token: string, marginSeconds: number): boolean {
  try {
    const [, payload] = token.split(".");
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as {
      exp?: number;
    };
    if (!decoded.exp) return true;
    return Date.now() / 1000 >= decoded.exp - marginSeconds;
  } catch {
    return true;
  }
}

/** Whose session this browser holds, or null. Only for telling two people's data apart on
 * this device; it is not checked, so never use it to allow anything. */
export function signedInId(): string | null {
  const token = typeof document === "undefined" ? null : getAccessToken();
  if (!token) return null;
  try {
    const payload = token.split(".")[1] ?? "";
    const claims: unknown = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    const sub = claims && typeof claims === "object" && "sub" in claims ? claims.sub : null;
    return typeof sub === "string" && sub ? sub : null;
  } catch {
    return null;
  }
}

/**
 * Manual check-before-call, not an interceptor: this app's api-client
 * helpers already take an explicit token argument per call (see
 * lib/api-client/client.ts), so the natural fit is a function callers
 * await right before a request, matching that existing shape rather than
 * introducing a fetch-wrapping interceptor this codebase doesn't have yet.
 *
 * Returns null (and clears cookies) if there's no way to get a valid
 * token, so the caller can bounce to /login.
 */
export async function ensureValidAccessToken(): Promise<string | null> {
  const accessToken = getAccessToken();
  if (accessToken && !expiresWithin(accessToken, 30)) {
    return accessToken;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    return null;
  }

  try {
    const newAccessToken = await refreshNative(refreshToken);
    setCookie(ACCESS_TOKEN_COOKIE, newAccessToken, ACCESS_TOKEN_TTL_SECONDS);
    return newAccessToken;
  } catch (caught) {
    // Only a refusal ends the session. An unreachable or failing server keeps it.
    const refused = caught instanceof ApiError && [400, 401, 403, 422].includes(caught.status);
    if (!refused) return accessToken ?? null;
    clearTokens();
    return null;
  }
}

export const SESSION_EXPIRED = "Your session expired. Sign in again.";

/** For an action that can't go ahead without a session: throws the message
 * to show instead of returning null. */
export async function requireAccessToken(): Promise<string> {
  const token = await ensureValidAccessToken();
  if (!token) throw new Error(SESSION_EXPIRED);
  return token;
}

/** Best-effort revoke, then clears local state unconditionally - a failed
 * revoke call shouldn't leave the user stuck "logged in" in this browser. */
export async function signOutNative(): Promise<void> {
  const refreshToken = getRefreshToken();
  if (refreshToken) {
    try {
      await logoutNative(refreshToken);
    } catch {
      // Best effort - clear local state either way.
    }
  }
  clearTokens();
}
