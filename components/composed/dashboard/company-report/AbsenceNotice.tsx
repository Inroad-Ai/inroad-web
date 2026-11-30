import { absenceMessage } from "@/lib/people-status";
import type { PeopleStatus } from "@/lib/types";

/** Why a company shows nobody: not collected, no team page, nobody listed on
 * it, a failed run, or an opt-out. `fallback` is the wording for when the
 * API did not say. */
export function AbsenceNotice({
  status,
  fallback,
  className = "",
}: {
  status: PeopleStatus | null | undefined;
  fallback: string;
  className?: string;
}) {
  const { text, reason } = absenceMessage(status, fallback);
  return (
    <div className={className}>
      <p className="text-sm leading-relaxed text-ink-muted">{text}</p>
      {reason ? <p className="mt-1 text-xs text-ink-faint">{reason}</p> : null}
    </div>
  );
}
