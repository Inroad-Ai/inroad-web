import { fail, json, route, unauthorized } from "../transport";
import { refreshAccess, issueTokens } from "../session";
import { ensureUser } from "../store";
import { userIdFor } from "../fixtures/personas";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function newToken(): string {
  return `mock-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

route("POST", "/api/auth/magic-link", ({ body, state }) => {
  const { email, mode } = (body ?? {}) as { email?: string; mode?: "signup" | "login" };
  const address = (email ?? "").trim().toLowerCase();
  if (!EMAIL.test(address)) return fail(422, "invalid_email", "Enter a valid email address.");

  // Only a finished account counts; a half-done signup resumes onboarding.
  const exists = Boolean(state.users[userIdFor(address)]?.profile);
  if (mode === "signup" && exists) {
    return json({ status: "exists", detail: "You already have an account." });
  }
  state.link = {
    email: address,
    token: newToken(),
    mode: mode ?? "login",
    expired: state.flags.linkExpired,
  };
  // The same answer for unknown addresses at login, so it cannot probe accounts.
  return json({ status: "sent", detail: "Check your email for a sign-in link." });
});

route("POST", "/api/auth/magic-link/verify", async ({ body, state }) => {
  const { token } = (body ?? {}) as { token?: string };
  const link = state.link;
  if (!link || link.token !== token) {
    return fail(410, "link_invalid", "This link is not valid.");
  }
  if (link.expired) return fail(410, "link_expired", "This link has expired.");
  const user = ensureUser(link.email);
  state.link = null;
  return json(await issueTokens(user.id));
});

route("POST", "/api/auth/refresh", async ({ body }) => {
  const { refresh_token } = (body ?? {}) as { refresh_token?: string };
  const access = refresh_token ? await refreshAccess(refresh_token) : null;
  return access ? json({ access_token: access }) : unauthorized();
});

route("POST", "/api/auth/logout", () => json({ detail: "Signed out." }));

route("GET", "/api/auth/me", ({ user }) =>
  user
    ? json({ id: user.id, email: user.email, email_verified: true, has_password: false })
    : unauthorized(),
);
