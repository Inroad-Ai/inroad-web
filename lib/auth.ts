import { fetchProfile } from "@/lib/api-client/client";

/** True when the person has a profile. Goals come and go: deleting the last one sends them to
 * "add a goal" on the home page, not back through setup. */
export async function isOnboarded(accessToken: string): Promise<boolean> {
  return Boolean(await fetchProfile(accessToken));
}

/** Where to land someone who just signed in. */
export async function resolvePostAuthPath(
  accessToken: string,
): Promise<"/onboarding" | "/overview"> {
  return (await isOnboarded(accessToken)) ? "/overview" : "/onboarding";
}
