import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** The setup footer: Back, an optional note and extra action, a way to skip this one step
 * where it can be skipped, then the main button. On a phone Back and the note are hidden;
 * the browser's back button works because each step has its own URL. */
export function SetupFooter({
  onBack,
  note,
  extra,
  label,
  onNext,
  onSkip,
  skipLabel = "Skip this step",
  disabled = false,
  loading = false,
}: {
  onBack?: () => void;
  note?: ReactNode;
  extra?: ReactNode;
  label: string;
  onNext: () => void;
  /** Leaves this step unanswered and moves on. Setup itself continues. */
  onSkip?: () => void;
  skipLabel?: string;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <>
      {onBack ? (
        <Button variant="ghost" size="lg" className="max-sm:hidden" onClick={onBack}>
          Back
        </Button>
      ) : null}
      {note ? <p className="hidden min-w-0 text-xs text-ink-muted sm:block">{note}</p> : null}
      <span className="flex-1 max-sm:hidden" />
      {extra ? <div className="max-sm:hidden">{extra}</div> : null}
      {onSkip ? (
        <Button variant="ghost" size="lg" className="shrink-0" disabled={loading} onClick={onSkip}>
          {skipLabel}
        </Button>
      ) : null}
      <Button
        size="lg"
        className={onSkip ? "max-sm:flex-1" : "max-sm:w-full"}
        disabled={disabled}
        loading={loading}
        onClick={onNext}
      >
        {label}
      </Button>
    </>
  );
}
