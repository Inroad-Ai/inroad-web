import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** The setup footer: Back, an optional note and extra action, then the main button.
 * On a phone only the main button shows, full width; the browser's back button works
 * because each step has its own URL. */
export function SetupFooter({
  onBack,
  note,
  extra,
  label,
  onNext,
  disabled = false,
  loading = false,
}: {
  onBack?: () => void;
  note?: ReactNode;
  extra?: ReactNode;
  label: string;
  onNext: () => void;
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
      <Button
        size="lg"
        className="max-sm:w-full"
        disabled={disabled}
        loading={loading}
        onClick={onNext}
      >
        {label}
      </Button>
    </>
  );
}
