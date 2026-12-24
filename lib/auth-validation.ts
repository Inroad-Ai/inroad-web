import { isValidEmail } from "@/lib/onboarding";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export type AuthMode = "login" | "signup";
export type AuthField = "email" | "password" | "confirmPassword";
export type AuthFieldErrors = Partial<Record<AuthField, string>>;

/** Top-to-bottom order of the form, used to decide which field gets focus first. */
export const AUTH_FIELD_ORDER: readonly AuthField[] = ["email", "password", "confirmPassword"];

export const PASSWORD_RULE = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;

/** The email message to show, or null. An empty value is left alone here; submit reports it. */
export function emailBlurError(email: string): string | null {
  if (email.trim() === "") return null;
  return isValidEmail(email) ? null : "That doesn't look like a real email.";
}

/** One message per field that can't be submitted yet. Empty object means the form is ready. */
export function validateAuthFields(
  mode: AuthMode,
  values: { email: string; password: string; confirmPassword: string },
): AuthFieldErrors {
  const errors: AuthFieldErrors = {};

  if (values.email.trim() === "") errors.email = "Enter your email address.";
  else if (!isValidEmail(values.email)) errors.email = "That doesn't look like a real email.";

  if (values.password === "") {
    errors.password = mode === "login" ? "Enter your password." : "Choose a password.";
  } else if (mode === "signup" && values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = PASSWORD_RULE;
  }

  if (mode === "signup") {
    if (values.confirmPassword === "") errors.confirmPassword = "Type your password again.";
    else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = "Those passwords don't match.";
    }
  }

  return errors;
}

/** The first field with an error, in form order. */
export function firstInvalidField(errors: AuthFieldErrors): AuthField | null {
  return AUTH_FIELD_ORDER.find((field) => errors[field] !== undefined) ?? null;
}
