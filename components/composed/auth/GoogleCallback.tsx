"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { capture } from "@/lib/analytics";
import { finishSignIn } from "@/lib/auth-flow";
import { destinationAfterSignIn, takeReturnPath } from "@/lib/return-path";

import { AuthFooterNote, AuthLink } from "./AuthFooterNote";
import { AuthHeading } from "./AuthHeading";

const FAILED: Record<string, string> = {
  cancelled: "Google sign-in was cancelled.",
  invalid_oauth_state:
    "This Google sign-in was already used or took too long. Go back and start it again.",
};

/** Where the backend sends the browser after Google sign-in. The session
 * arrives in the URL fragment rather than the query string, because a
 * fragment is never sent to a server: it stays out of access logs and
 * Referer headers. That also means only client-side code can read it, which
 * is why this is a page and not a route handler. */
export function GoogleCallback() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  // Reading the fragment consumes it: the tokens are cleared from the URL
  // below. Under React's development double-invoke that would leave the
  // second run looking at an empty fragment and reporting a failed sign-in
  // over the top of a successful one, so the whole effect runs once.
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");

    if (!accessToken || !refreshToken) {
      setError(FAILED[params.get("error") ?? ""] ?? "Google sign-in didn't complete. Try again.");
      return;
    }

    // Drop the tokens out of the address bar before anything else renders,
    // so they aren't sitting in history or on screen.
    window.history.replaceState(null, "", window.location.pathname);

    finishSignIn({ access_token: accessToken, refresh_token: refreshToken, token_type: "bearer" })
      .then((path) => {
        capture("logged_in", accessToken, { method: "google" });
        router.replace(destinationAfterSignIn(path, takeReturnPath()));
        router.refresh();
      })
      .catch(() => setError("Signed in, but couldn't load your account. Try again."));
  }, [router]);

  if (error) {
    return (
      <div className="grid gap-7">
        <AuthHeading title="Couldn't sign you in">{error}</AuthHeading>
        <AuthFooterNote>
          <AuthLink href="/login">Back to sign in</AuthLink>
        </AuthFooterNote>
      </div>
    );
  }

  return (
    <AuthHeading isLive title="Signing you in">
      Finishing up with Google. This takes a second.
    </AuthHeading>
  );
}
