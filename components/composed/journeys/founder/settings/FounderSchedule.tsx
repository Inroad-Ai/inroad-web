"use client";

import { DashboardPanel } from "@/components/composed/dashboard/DashboardPanel";
import { Chip } from "@/components/ui/Chip";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { useProductChoice, type ProductRef } from "@/lib/data/founder";
import {
  changeSearchSettings,
  useAction,
  useSearchSettings,
} from "@/lib/data/founder-search-controls";
import { nextLookText, toggleDay, WEEK_DAYS } from "@/lib/founder/search-controls";
import type { Frequency, SearchSettingsChange } from "@/lib/founder/search-controls-api";
import { useGoals } from "@/lib/workspace/goals";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function Times({ target }: { target: ProductRef }) {
  const settings = useSearchSettings(target);
  const { run, busy, error } = useAction();
  const current = settings.status === "ready" ? settings.data : null;
  const change = (next: SearchSettingsChange) => void run(() => changeSearchSettings(target, next));
  // The hour means the founder's own clock, so the zone goes with every time choice.
  const changeTime = (next: SearchSettingsChange) =>
    change({ ...next, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  const next = nextLookText(current?.next_run_at);

  return (
    <DashboardPanel
      id="search-times"
      title="When we look for companies"
      description="We pause if you do not sign in for two weeks."
    >
      <div className="grid max-w-md gap-4">
        <label className="grid gap-1 text-sm font-sans-semibold text-ink">
          How often
          <Select
            value={current?.frequency ?? "off"}
            disabled={!current || busy}
            onChange={(event) => change({ frequency: event.target.value as Frequency })}
          >
            <option value="off">Only when I ask</option>
            <option value="daily">Every day</option>
            <option value="weekly">Every week</option>
          </Select>
        </label>
        {current && current.frequency !== "off" ? (
          <>
            <label className="grid gap-1 text-sm font-sans-semibold text-ink">
              At what time
              <Select
                value={current.hour ?? ""}
                disabled={busy}
                onChange={(event) => changeTime({ hour: Number(event.target.value) })}
              >
                {current.hour === null || current.hour === undefined ? (
                  <option value="">Any time</option>
                ) : null}
                {HOURS.map((hour) => (
                  <option key={hour} value={hour}>
                    {`${String(hour).padStart(2, "0")}:00`}
                  </option>
                ))}
              </Select>
            </label>
            {current.days?.length ? (
              <div role="group" aria-label="On which days" className="flex flex-wrap gap-2">
                {WEEK_DAYS.map((label, day) => (
                  <Chip
                    key={label}
                    selected={current.days?.includes(day)}
                    disabled={busy}
                    onClick={() => changeTime({ days: toggleDay(current.days ?? [], day) })}
                  >
                    {label}
                  </Chip>
                ))}
              </div>
            ) : null}
            {next ? <p className="text-sm text-ink-muted">{next}</p> : null}
          </>
        ) : null}
        {error || settings.status === "error" ? (
          <Notice tone="error">{error ?? "We could not read this choice."}</Notice>
        ) : null}
      </div>
    </DashboardPanel>
  );
}

function ForGoal({ goalId }: { goalId: string }) {
  const { current } = useProductChoice(goalId);
  return current ? <Times target={{ goalId, productId: current.id }} /> : null;
}

/** The founder's repeat search: how often, and on which days at what time. */
export function FounderSchedule() {
  const { active } = useGoals();
  return active?.journey === "founder" ? <ForGoal goalId={active.id} /> : null;
}
