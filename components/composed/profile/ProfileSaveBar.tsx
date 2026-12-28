import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";

import type { SaveStatus } from "./profile-form-state";

export function ProfileSaveBar({
  status,
  resting = false,
  aboveTabBar = false,
  saving,
  saveError,
  onSave,
}: {
  status: SaveStatus;
  /** Nothing to save: on a phone the bar waits at the end and does not cover the form. */
  resting?: boolean;
  /** This journey has a bottom bar, which covers the foot of a phone screen. */
  aboveTabBar?: boolean;
  saving: boolean;
  saveError: string | null;
  onSave: () => void;
}) {
  return (
    <div
      className={`sticky z-10 flex items-center justify-between gap-3 rounded-card bg-surface p-3 pl-5 shadow-pop max-sm:pl-4 sm:rounded-full ${
        aboveTabBar ? "bottom-4 max-md:bottom-24" : "bottom-4"
      } ${resting ? "max-sm:static" : ""}`}
    >
      <p
        className="flex min-w-0 items-center gap-2.5 text-sm font-sans-semibold"
        aria-live="polite"
      >
        {saveError ? (
          <>
            <StatusDot state="failed" />
            <span className="text-error">{saveError}</span>
          </>
        ) : (
          <>
            <StatusDot state={status.tone} />
            <span className="flex min-w-0 flex-wrap gap-x-2.5">
              <span className={status.tone === "done" ? "text-ink-muted" : "text-ink"}>
                {status.message}
              </span>
              {status.note ? <span className="font-sans text-ink-muted">{status.note}</span> : null}
            </span>
          </>
        )}
      </p>
      <Button
        type="button"
        className="max-sm:h-11"
        onClick={onSave}
        loading={saving}
        disabled={!status.canSave && !saveError}
      >
        {saving ? "Saving..." : "Save profile"}
      </Button>
    </div>
  );
}
