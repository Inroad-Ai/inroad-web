import type { ReactNode } from "react";

/** One setup question: its label, a line on why it is asked, then the control. On a
 * phone the line is hidden from view but still read out by screen readers. Pass
 * `group` when the control is a set of chips rather than one input. */
export function Question({
  id,
  label,
  hint,
  error,
  group = false,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  group?: boolean;
  children: ReactNode;
}) {
  const hintText = hint ? (
    <p id={`${id}-hint`} className="mt-0.5 text-xs text-ink-muted max-sm:sr-only">
      {hint}
    </p>
  ) : null;
  const errorText = error ? (
    <p id={`${id}-error`} className="mt-2 text-xs font-sans-semibold text-error" aria-live="polite">
      {error}
    </p>
  ) : null;
  if (group) {
    return (
      <fieldset aria-describedby={hint ? `${id}-hint` : undefined} className="min-w-0">
        <legend className="text-sm font-sans-semibold text-ink">{label}</legend>
        {hintText}
        <div className="mt-2">{children}</div>
        {errorText}
      </fieldset>
    );
  }
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-sans-semibold text-ink">
        {label}
      </label>
      {hintText}
      <div className="mt-2">{children}</div>
      {errorText}
    </div>
  );
}

/** The aria-describedby a control inside a Question should carry. */
export const describedBy = (id: string, hint?: string, error?: string | null) =>
  [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
