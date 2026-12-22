import { fetchGoal, fetchProfile, type TokenPair } from "@/lib/api-client/client";
import { resolvePostAuthPath } from "@/lib/auth";
import { storeTokens } from "@/lib/auth-native/browser";

export const PENDING_EMAIL_KEY = "inroad:pending-email";
const LAST_USER_KEY = "inroad:last-user";

export interface LastUser {
  name: string;
  goal: string | null;
}

export function readLastUser(): LastUser | null {
  try {
    const raw = window.localStorage.getItem(LAST_USER_KEY);
    return raw ? (JSON.parse(raw) as LastUser) : null;
  } catch {
    return null;
  }
}

/** Stores the session, remembers who signed in on this browser, and says where to go next. */
export async function finishSignIn(tokens: TokenPair): Promise<string> {
  storeTokens(tokens);
  try {
    const [profile, goal] = await Promise.all([
      fetchProfile(tokens.access_token),
      fetchGoal(tokens.access_token),
    ]);
    if (profile) {
      const name = `${profile.first_name} ${profile.last_name}`.trim();
      window.localStorage.setItem(LAST_USER_KEY, JSON.stringify({ name, goal: goal.text }));
    }
  } catch {
    // Remembering the user is a convenience; sign-in goes ahead without it.
  }
  return resolvePostAuthPath(tokens.access_token);
}
