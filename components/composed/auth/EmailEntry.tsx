"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { googleSignInUrl, requestMagicLink } from "@/lib/api-client/client";
import { PENDING_EMAIL_KEY } from "@/lib/auth-flow";
import { MOCK_MODE } from "@/lib/mock/config";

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
    if (MOCK_MODE) router.push("/auth/google");
    else window.location.href = googleSignInUrl();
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
            Looks like you already have an account. <AuthLink href="/login">Sign in?</AuthLink>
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
