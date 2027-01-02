"use client";

import type { SendingMode, UserSettingsUpdate } from "@/lib/api-client/client";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { SelectableCard } from "@/components/ui/SelectableCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSettings } from "@/hooks/useSettings";
import { reloadSendLists } from "@/lib/data/sending";

const OPTIONS: { value: SendingMode; label: string; description: string }[] = [
  {
    value: "manual",
    label: "I approve each message",
    description: "Introlee writes the drafts. Nothing goes out until you approve it.",
  },
  {
    value: "automatic",
    label: "Send the strongest ones for me",
    description:
      "A first message goes out on its own only when it rests on real work of theirs, the address is verified, and you have approved at least five by hand. Everything else waits for you, unless you also turn on follow-ups below.",
  },
];

/** Saves on click. Manual is the default. */
export function SendingModeOptions() {
  const { settings, loading, saving, error, update } = useSettings();
  // Switching off also cancels queued emails, so the waiting list is read again.
  const change = async (changes: UserSettingsUpdate) => {
    await update(changes);
    reloadSendLists();
  };

  return (
    <div>
      {loading || !settings ? (
        error ? null : (
          <div className="grid gap-3 sm:grid-cols-2" role="status" aria-label="Loading">
            {OPTIONS.map((option) => (
              <Skeleton key={option.value} className="h-28 rounded-nest" />
            ))}
          </div>
        )
      ) : (
        <div
          role="group"
          aria-label="Sending mode"
          aria-busy={saving}
          className="grid gap-3 sm:grid-cols-2"
        >
          {OPTIONS.map((option) => (
            <SelectableCard
              key={option.value}
              selected={settings.sending_mode === option.value}
              onClick={() => void change({ sending_mode: option.value })}
            >
              <span className="block font-display text-lg font-sans-semibold tracking-heading">
                {option.label}
              </span>
              <span className="mt-1 block text-xs text-ink-muted">{option.description}</span>
            </SelectableCard>
          ))}
        </div>
      )}
      {settings?.sending_mode === "automatic" ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            size="sm"
            variant="quiet"
            disabled={saving}
            onClick={() => void change({ sending_mode: "manual" })}
          >
            Stop automatic sending
          </Button>
          <p className="text-xs text-ink-muted">
            Also cancels the emails it has queued. Ones you approved stay.
          </p>
        </div>
      ) : null}
      {settings?.sending_mode === "automatic" ? (
        <label className="mt-4 flex items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0"
            checked={settings.auto_follow_ups}
            disabled={saving}
            onChange={(e) => void change({ auto_follow_ups: e.target.checked })}
          />
          <span>
            <span className="block font-sans-semibold">Send follow-ups too</span>
            <span className="block text-xs text-ink-muted">
              A follow-up goes out on its own only when one is due, it rests on something new and
              real about them, the address is verified, and their Gmail thread, read again just
              before, shows no reply. If the thread cannot be read, it waits for you. Off by
              default.
            </span>
          </span>
        </label>
      ) : null}
      {saving ? (
        <p className="mt-3 text-xs text-ink-muted" role="status">
          Saving...
        </p>
      ) : null}
      {error ? (
        <Notice size="xs" className="mt-3">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
