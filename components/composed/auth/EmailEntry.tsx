"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { requestMagicLink } from "@/lib/api-client/client";
import { PENDING_EMAIL_KEY } from "@/lib/auth-flow";
import { OTHER_EMAIL_NOTES, PERSONAS, TEST_NOTES } from "@/lib/mock/fixtures/personas";

import { AuthFooterNote, AuthLink } from "./AuthFooterNote";

/** Email field, the "continue" button and the Google alternative, for signup and login. */
export function EmailEntry({
  mode,
  initialEmail = "",
}: {
  mode: "signup" | "login";
  initialEmail?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exists, setExists] = useState(false);
  const isSignup = mode === "signup";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setExists(false);
    setBusy(true);
    try {
      const status = await requestMagicLink(email.trim(), mode);
      if (status === "exists") {
        setExists(true);
        return;
      }
      window.sessionStorage.setItem(
        PENDING_EMAIL_KEY,
        JSON.stringify({ email: email.trim(), mode }),
      );
      router.push("/check-email");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function google() {
    router.push("/auth/google");
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <Field label="Email" htmlFor="email" error={error}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
          />
        </Field>
        {exists ? (
          <Notice tone="neutral" boxed>
            Looks like you already have an account. <AuthLink href="/login">Sign in?</AuthLink> To
            redo onboarding with this email, use Reset all mock data in the Mock panel.
          </Notice>
        ) : null}
        <Button type="submit" size="lg" loading={busy} disabled={!email.trim()}>
          {isSignup ? "Continue with email" : "Send sign-in link"}
        </Button>
      </form>
      <p className="text-center text-xs text-ink-muted">or</p>
      <Button type="button" variant="quiet" size="lg" onClick={google}>
        Continue with Google
      </Button>
      <div className="rounded-md bg-surface-raised p-3 text-xs text-ink-muted">
        <p className="font-sans-semibold text-ink">Test emails (click to fill in)</p>
        <ul className="mt-2 space-y-2">
          {PERSONAS.filter((p) => p.returning === !isSignup).map((p) => (
            <li key={p.email}>
              <button
                type="button"
                className="font-mono text-ink underline underline-offset-2"
                onClick={() => setEmail(p.email)}
              >
                {p.email}
              </button>
              <span className="block">{TEST_NOTES[p.email]}</span>
            </li>
          ))}
          {isSignup
            ? OTHER_EMAIL_NOTES.map(([address, note]) => (
                <li key={address}>
                  <span className="font-mono text-ink">{address}</span>
                  <span className="block">{note}</span>
                </li>
              ))
            : null}
        </ul>
        <p className="mt-2">
          {isSignup
            ? "Returning users are on the sign-in page."
            : "New people and onboarding cases are on the sign-up page."}
        </p>
      </div>
      <AuthFooterNote>
        {isSignup ? (
          <>
            Already have an account? <AuthLink href="/login">Sign in</AuthLink>
          </>
        ) : (
          <>
            New to Inroad? <AuthLink href="/signup">Create an account</AuthLink>
          </>
        )}
      </AuthFooterNote>
    </div>
  );
}
