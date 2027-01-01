"use client";

import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { useSettings } from "@/hooks/useSettings";

import { SettingRow } from "./SettingRow";

/** Saves on change. On by default; nothing it writes is sent without approval. */
export function DailyReviewToggle() {
  const { settings, loading, saving, error, update } = useSettings();
  const enabled = settings?.daily_review_enabled ?? true;

  return (
    <div>
      <SettingRow
        label="Daily review"
        hint={
          enabled
            ? "On. Each day IntroLee looks for new matches, writes first messages and follow-ups, and tells you about news at your companies. Follow-ups wait for you; first messages follow your sending mode."
            : "Off. IntroLee does nothing in the background for you."
        }
      >
        {loading || !settings ? (
          error ? null : (
            <Skeleton className="h-6 w-11 rounded-full" />
          )
        ) : (
          <Switch
            checked={enabled}
            disabled={saving}
            label="Daily review"
            onChange={(next) => update({ daily_review_enabled: next })}
          />
        )}
      </SettingRow>
      {error ? (
        <Notice size="xs" className="mt-3">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
