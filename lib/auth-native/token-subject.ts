/** The account id inside an access token, or null. The signature is not checked, so never use
 * it to allow anything. */
export function tokenSubject(token: string): string | null {
  try {
    const payload = token.split(".")[1] ?? "";
    const claims: unknown = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    const sub = claims && typeof claims === "object" && "sub" in claims ? claims.sub : null;
    return typeof sub === "string" && sub ? sub : null;
  } catch {
    return null;
  }
}
