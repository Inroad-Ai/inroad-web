import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";

import type { SaveStatus } from "./profile-form-state";

export function ProfileSaveBar({
  status,
  saving,
  saveError,
  onSave,
}: {
  status: SaveStatus;
  saving: boolean;
  saveError: string | null;
  onSave: () => void;
}) {
  return (
    <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-card bg-surface p-3 pl-5 shadow-pop sm:flex-row sm:items-center sm:justify-between sm:rounded-full">
      <p className="flex items-center gap-2.5 text-sm font-sans-semibold" aria-live="polite">
        {saveError ? (
          <>
            <StatusDot state="failed" />
            <span className="text-error">{saveError}</span>
          </>
        ) : (
          <>
            <StatusDot state={status.tone} />
            <span className={status.tone === "done" ? "text-ink-muted" : "text-ink"}>
              {status.message}
            </span>
            {status.note ? <span className="font-sans text-ink-muted">{status.note}</span> : null}
          </>
        )}
      </p>
      <Button
        type="button"
        onClick={onSave}
        loading={saving}
        disabled={!status.canSave && !saveError}
      >
        {saving ? "Saving..." : "Save profile"}
      </Button>
    </div>
  );
}
