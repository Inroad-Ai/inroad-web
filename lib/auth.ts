import { fetchGoals, fetchProfile } from "@/lib/api-client/client";

/** True when the person has a profile and at least one goal, in any status. */
export async function isOnboarded(accessToken: string): Promise<boolean> {
  const [profile, goals] = await Promise.all([fetchProfile(accessToken), fetchGoals(accessToken)]);
  return Boolean(profile) && goals.length > 0;
}

/** Where to land someone who just signed in. */
export async function resolvePostAuthPath(
  accessToken: string,
): Promise<"/onboarding" | "/overview"> {
  return (await isOnboarded(accessToken)) ? "/overview" : "/onboarding";
}
