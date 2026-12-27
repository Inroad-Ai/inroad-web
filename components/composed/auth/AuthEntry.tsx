import type { JourneyId } from "@/lib/api-client/pending-paths";

import { AuthForm } from "./AuthForm";

export function AuthEntry({
  mode,
  notice,
  path,
}: {
  mode: "signup" | "login";
  /** Why sign-in is needed, when someone was sent here from a page. */
  notice?: string | null;
  /** The path picked on the home page, named under the sign-up heading. */
  path?: JourneyId | null;
}) {
  return <AuthForm mode={mode} notice={notice} path={path} />;
}
