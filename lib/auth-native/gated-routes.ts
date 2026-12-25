/** Route prefixes that need a session. middleware.ts enforces them; the sign-in
 * screen uses the same list to decide which return paths it will honour. */
export const GATED_PREFIXES = [
  "/onboarding",
  "/overview",
  "/research",
  "/companies",
  "/contacts",
  "/messages",
  "/explore",
  "/saved",
  "/product",
  "/projects",
  "/profile",
  "/settings",
  "/integrations",
  "/notifications",
  "/applications",
  "/resume",
  "/skills",
  "/goal",
] as const;
