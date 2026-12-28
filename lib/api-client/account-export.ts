import { apiClient, authHeaders, unwrap } from "./client";

const UNREACHABLE = "Could not prepare your download. Try again.";

/** Everything the account holds, as the server sends it. */
export async function fetchDataExport(accessToken: string): Promise<Record<string, unknown>> {
  const result = await apiClient.GET("/api/auth/export", {
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}
