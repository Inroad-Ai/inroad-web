"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { deleteAccount, fetchMe } from "@/lib/api-client/client";
import { clearTokens, requireAccessToken } from "@/lib/auth-native/browser";
import { useLive } from "@/lib/data/use-live";

import { DashboardPanel } from "../DashboardPanel";

/** Deleting the account for good: the email typed back, and the password when
 * there is one. */
export function DeleteAccount() {
  const me = useLive((token, signal) => fetchMe(token, signal), "me");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (me.status !== "ready") return null;
  const needsPassword = me.data.has_password;
  const confirmed =
    email.trim().toLowerCase() === me.data.email.toLowerCase() && (!needsPassword || password);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(email, needsPassword ? password : null, await requireAccessToken());
      clearTokens();
      window.localStorage.clear();
      window.sessionStorage.clear();
      window.location.assign("/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete your account.");
      setBusy(false);
    }
  }

  return (
    <DashboardPanel
      id="delete-account"
      title="Delete your account"
      description="Removes your account, profile, pipelines, saved companies and people, notes, drafts, send records and connected accounts. Emails already sent stay in your mailbox and theirs. Public company research is not personal to you and is kept."
    >
      {open ? (
        <form
          className="grid max-w-sm gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (confirmed) void remove();
          }}
        >
          <Field label={`Type ${me.data.email} to confirm`} htmlFor="delete-email">
            <Input
              id="delete-email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          {needsPassword ? (
            <Field label="Your password" htmlFor="delete-password">
              <Input
                id="delete-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
          ) : null}
          <p className="text-sm text-ink-muted">This cannot be undone.</p>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" loading={busy} disabled={!confirmed}>
              Delete my account
            </Button>
            <Button type="button" size="sm" variant="quiet" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button size="sm" variant="ghost" className="text-error" onClick={() => setOpen(true)}>
          Delete account
        </Button>
      )}
    </DashboardPanel>
  );
}
