"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ApiError, completeOAuth, type Connection } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { readOAuthReturn } from "@/lib/oauth-return";

import { labelFor } from "./providers";

export interface RedirectNotice {
  text: string;
  isError: boolean;
  /** Which provider the connect was for. */
  provider: string | null;
}

function failure(provider: string | null, reason?: string): RedirectNotice {
  const text = reason ?? `Could not connect ${labelFor(provider)}. Try again.`;
  return { text, isError: true, provider };
}

/** Finishes a connect that came back from the provider, shows a one-line
 * banner, and strips the query string so a refresh doesn't repeat it. */
export function useOAuthRedirectNotice(
  ready: boolean,
  onConnected: (connection: Connection) => void,
): RedirectNotice | null {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [notice, setNotice] = useState<RedirectNotice | null>(null);
  // The code works once, and an effect can run twice.
  const handled = useRef(false);

  useEffect(() => {
    // Waits for the list to load, so a late response can't overwrite the new connection.
    if (!ready || handled.current) return;
    const result = readOAuthReturn(searchParams);
    if (!result) return;
    handled.current = true;
    router.replace(pathname);

    if (result.kind === "failed") {
      setNotice(failure(result.provider));
      return;
    }
    const { provider, code, state } = result;
    void (async () => {
      try {
        const token = await ensureValidAccessToken();
        if (!token) {
          setNotice(failure(provider));
          return;
        }
        onConnected(await completeOAuth(provider, code, state, token));
        setNotice({ text: `${labelFor(provider)} connected.`, isError: false, provider });
      } catch (caught) {
        const wrongAccount = caught instanceof ApiError && caught.code === "oauth_wrong_account";
        setNotice(failure(provider, wrongAccount ? caught.message : undefined));
      }
    })();
    // Runs once per landing: router.replace changes the query this reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return notice;
}
