"use client";

import { AutomaticWorkNote } from "@/components/composed/dashboard/settings/AutomaticWorkNote";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import type { ProductRef } from "@/lib/data/founder";
import {
  changeSearchSettings,
  useAction,
  useSearchSettings,
} from "@/lib/data/founder-search-controls";
import { nextLookText } from "@/lib/founder/search-controls";
import type { Frequency } from "@/lib/founder/search-controls-api";

/** How often we search again for this product. */
export function LookAgain({ target }: { target: ProductRef }) {
  const settings = useSearchSettings(target);
  const { run, busy, error } = useAction();
  const current = settings.status === "ready" ? settings.data : null;
  const next = nextLookText(current?.next_run_at);
  return (
    <div className="py-2.5 text-sm">
      <label htmlFor="look-again" className="block font-sans-semibold text-ink">
        Choose when we look again
      </label>
      <p className="mb-2 text-ink-muted">
        {next
          ? `${next}. We pause if you do not sign in for two weeks.`
          : "Only when you ask, unless you change it"}
      </p>
      <Select
        id="look-again"
        className="w-full max-sm:[&>select]:min-h-11"
        value={current?.frequency ?? "off"}
        disabled={!current || busy}
        onChange={(event) =>
          void run(() =>
            changeSearchSettings(target, { frequency: event.target.value as Frequency }),
          )
        }
      >
        <option value="off">Only when I ask</option>
        <option value="daily">Every day</option>
        <option value="weekly">Every week</option>
      </Select>
      {current && current.frequency !== "off" ? <AutomaticWorkNote className="mt-2" /> : null}
      {error || settings.status === "error" ? (
        <Notice className="mt-2">{error ?? "We could not read this choice."}</Notice>
      ) : null}
    </div>
  );
}
