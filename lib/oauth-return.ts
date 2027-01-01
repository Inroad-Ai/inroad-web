import type { OAuthProvider } from "@/lib/api-client/client";

export type OAuthReturn =
  | { kind: "finish"; provider: OAuthProvider; code: string; state: string }
  | { kind: "failed"; provider: string | null };

const PROVIDERS: readonly string[] = ["gmail", "apollo"] satisfies OAuthProvider[];

/** What a connect left in the query when it came back from the provider. */
export function readOAuthReturn(params: { get(name: string): string | null }): OAuthReturn | null {
  const provider = params.get("provider");
  if (params.get("connect_error")) return { kind: "failed", provider };

  const code = params.get("connect_code");
  const state = params.get("connect_state");
  if (!code || !state || !provider || !PROVIDERS.includes(provider)) return null;
  return { kind: "finish", provider: provider as OAuthProvider, code, state };
}
