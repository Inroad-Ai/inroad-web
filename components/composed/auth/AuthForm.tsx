"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { PasswordInput } from "@/components/ui/PasswordInput";
import type { JourneyId } from "@/lib/api-client/pending-paths";
import { ApiError, login, resendVerification, signup } from "@/lib/api-client/client";
import { finishSignIn } from "@/lib/auth-flow";
import { destinationAfterSignIn, takeReturnPath } from "@/lib/return-path";
import {
  PASSWORD_RULE,
  emailBlurError,
  firstInvalidField,
  validateAuthFields,
  type AuthField,
  type AuthFieldErrors,
} from "@/lib/auth-validation";

import { AuthFooterNote, AuthLink } from "./AuthFooterNote";
import { AuthHeading } from "./AuthHeading";
import { CheckYourEmail } from "./CheckYourEmail";
import { GoogleSignIn } from "./GoogleSignIn";
import { LandingNote } from "./LandingNote";
import { LastSignedIn } from "./LastSignedIn";

type Mode = "login" | "signup";

const COPY: Record<
  Mode,
  {
    heading: string;
    subheading: string;
    submitLabel: string;
    switchPrompt: string;
    switchHref: string;
    switchLabel: string;
  }
> = {
  login: {
    heading: "Sign in",
    subheading: "Pick up where your research left off.",
    submitLabel: "Sign in",
    switchPrompt: "New here?",
    switchHref: "/signup",
    switchLabel: "Create an account",
  },
  signup: {
    heading: "Create your account",
    subheading: "A few short questions come next, then your results. We save what we find here.",
    submitLabel: "Create account",
    switchPrompt: "Already have an account?",
    switchHref: "/login",
    switchLabel: "Sign in",
  },
};

export function AuthForm({
  mode,
  notice,
  path,
}: {
  mode: Mode;
  notice?: string | null;
  path?: JourneyId | null;
}) {
  const router = useRouter();
  const copy = COPY[mode];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  function setFieldError(field: AuthField, message: string | null) {
    setFieldErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function clearErrorsOnEdit(...fields: AuthField[]) {
    setFieldErrors((current) => {
      const next = { ...current };
      for (const field of fields) delete next[field];
      return next;
    });
    setError(null);
    setUnverified(false);
  }

  function fieldProps(field: AuthField, id: string) {
    const message = fieldErrors[field];
    return {
      "aria-invalid": message ? true : undefined,
      "aria-describedby": message ? `${id}-error` : undefined,
    } as const;
  }

  async function handleResendFromLogin() {
    await resendVerification(email.trim());
    setUnverified(false);
    setError("Sent. Check your inbox for a new link.");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const errors = validateAuthFields(mode, { email, password, confirmPassword });
    setFieldErrors(errors);
    const invalid = firstInvalidField(errors);
    if (invalid) {
      document
        .getElementById(invalid === "confirmPassword" ? "confirm-password" : invalid)
        ?.focus();
      return;
    }

    setSubmitting(true);
    setError(null);
    setUnverified(false);

    try {
      if (mode === "signup") {
        await signup(email.trim(), password);
        setAwaitingConfirmation(true);
        return;
      }

      const tokens = await login(email.trim(), password);
      router.push(destinationAfterSignIn(await finishSignIn(tokens), takeReturnPath()));
      router.refresh();
    } catch (submitError) {
      if (submitError instanceof ApiError && submitError.code === "email_not_verified") {
        setUnverified(true);
      }
      setError(
        submitError instanceof ApiError ? submitError.message : "Something went wrong. Try again.",
      );
      setSubmitting(false);
    }
  }

  if (awaitingConfirmation) {
    return <CheckYourEmail email={email.trim()} />;
  }

  return (
    <div className="grid gap-5">
      <AuthHeading title={copy.heading}>{notice ?? copy.subheading}</AuthHeading>
      {mode === "signup" ? <LandingNote path={path} /> : <LastSignedIn />}

      <GoogleSignIn />

      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <Field label="Email" htmlFor="email" error={fieldErrors.email} errorId="email-error">
          <Input
            className="h-12"
            id="email"
            type="email"
            autoFocus
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearErrorsOnEdit("email");
            }}
            onBlur={() => setFieldError("email", emailBlurError(email))}
            placeholder="you@example.com"
            {...fieldProps("email", "email")}
          />
        </Field>
        {/* The link follows the field in the DOM so Tab goes from email to password. */}
        <div className="relative">
          <Field
            label="Password"
            htmlFor="password"
            error={fieldErrors.password}
            errorId="password-error"
            hint={mode === "signup" && !fieldErrors.password ? PASSWORD_RULE : undefined}
          >
            <PasswordInput
              id="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearErrorsOnEdit("password", "confirmPassword");
              }}
              {...fieldProps("password", "password")}
            />
          </Field>
          {mode === "login" ? (
            <Link
              href="/forgot-password"
              className="absolute right-0 top-0 py-0.5 text-xs text-ink-muted underline decoration-ink/30 underline-offset-4 transition-colors duration-fast hover:text-ink"
            >
              Forgot password?
            </Link>
          ) : null}
        </div>
        {mode === "signup" ? (
          <Field
            label="Confirm password"
            htmlFor="confirm-password"
            error={fieldErrors.confirmPassword}
            errorId="confirm-password-error"
          >
            <PasswordInput
              id="confirm-password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearErrorsOnEdit("confirmPassword");
              }}
              {...fieldProps("confirmPassword", "confirm-password")}
            />
          </Field>
        ) : null}

        {error ? <Notice>{error}</Notice> : null}
        {unverified ? (
          <button
            type="button"
            onClick={handleResendFromLogin}
            className="justify-self-start text-sm font-sans-semibold text-signal-teal underline-offset-4 hover:underline"
          >
            Send the confirmation link again
          </button>
        ) : null}

        <Button type="submit" size="lg" loading={submitting} className="mt-1 h-12 w-full">
          {submitting ? "Working..." : copy.submitLabel}
        </Button>
      </form>

      {mode === "signup" ? (
        <AuthFooterNote>
          You must be 18 or older to join. By creating an account you agree to the{" "}
          <AuthLink href="/terms">Terms</AuthLink> and the{" "}
          <AuthLink href="/privacy">Privacy Policy</AuthLink>.
        </AuthFooterNote>
      ) : null}

      <AuthFooterNote>
        {copy.switchPrompt} <AuthLink href={copy.switchHref}>{copy.switchLabel}</AuthLink>
      </AuthFooterNote>
    </div>
  );
}
