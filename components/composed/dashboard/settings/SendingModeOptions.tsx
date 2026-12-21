"use client";

import type { SendingMode } from "@/lib/api-client/client";
import { Notice } from "@/components/ui/Notice";
import { SelectableCard } from "@/components/ui/SelectableCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSettings } from "@/hooks/useSettings";

const OPTIONS: { value: SendingMode; label: string; description: string }[] = [
  {
    value: "manual",
    label: "I approve each message",
    description: "Inroad writes the drafts. Nothing goes out until you approve it.",
  },
  {
    value: "automatic",
    label: "Send the strongest ones for me",
    description:
      "A first message goes out on its own only when it rests on real work of theirs, the address is verified, and you have approved at least five by hand. Everything else waits for you.",
  },
];

/** Saves on click. Manual is the default. */
export function SendingModeOptions() {
  const { settings, loading, saving, error, update } = useSettings();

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
              onClick={() => update({ sending_mode: option.value })}
            >
              <span className="block font-display text-lg font-sans-semibold tracking-heading">
                {option.label}
              </span>
              <span className="mt-1 block text-xs text-ink-muted">{option.description}</span>
            </SelectableCard>
          ))}
        </div>
      )}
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
