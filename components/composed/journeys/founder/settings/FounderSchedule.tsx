"use client";

import { DashboardPanel } from "@/components/composed/dashboard/DashboardPanel";
import { SettingRow } from "@/components/composed/dashboard/settings/SettingRow";
import { Chip } from "@/components/ui/Chip";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { useProductChoice, type ProductRef } from "@/lib/data/founder";
import {
  changeSearchSettings,
  useAction,
  useSearchSettings,
} from "@/lib/data/founder-search-controls";
import {
  hourText,
  limitChoices,
  limitLabel,
  mondayTwice,
  nextLookText,
  toggleDay,
  WEEK_DAYS,
  weekLooks,
} from "@/lib/founder/search-controls";
import type {
  Frequency,
  SearchSettings,
  SearchSettingsChange,
} from "@/lib/founder/search-controls-api";
import { useGoals } from "@/lib/workspace/goals";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function Limits({
  settings,
  busy,
  onChange,
  onChangeTime,
}: {
  settings: SearchSettings;
  busy: boolean;
  onChange: (next: SearchSettingsChange) => void;
  onChangeTime: (next: SearchSettingsChange) => void;
}) {
  const limit = settings.daily_limit ?? null;
  const monday = mondayTwice(settings);
  return (
    <div className="grid gap-5">
      <SettingRow
        label="Look for up to"
        hint="So you never get more than you can read. A search you start yourself has no limit."
      >
        <Select
          aria-label="Look for up to"
          value={limit ?? ""}
          disabled={busy}
          onChange={(event) =>
            onChange({ daily_limit: event.target.value ? Number(event.target.value) : null })
          }
        >
          {limitChoices(limit).map((choice) => (
            <option key={choice ?? "none"} value={choice ?? ""}>
              {limitLabel(choice)}
            </option>
          ))}
        </Select>
      </SettingRow>
      <SettingRow
        label="Stop when I do nothing for a week"
        hint={
          settings.pause_when_idle
            ? "Your list stays. We go on when you are back."
            : "Off. We stop after two weeks away, and go on when you are back."
        }
      >
        <Switch
          label="Stop when I do nothing for a week"
          checked={settings.pause_when_idle}
          disabled={busy}
          onChange={(on) => onChange({ pause_when_idle: on })}
        />
      </SettingRow>
      {settings.frequency === "daily" ? (
        <SettingRow label="Look faster on Monday" hint={monday.hint}>
          <Switch
            label="Look faster on Monday"
            checked={settings.monday_twice}
            disabled={busy || (!monday.possible && !settings.monday_twice)}
            onChange={(on) => onChangeTime({ monday_twice: on })}
          />
        </SettingRow>
      ) : null}
    </div>
  );
}

function Week({ settings }: { settings: SearchSettings }) {
  const looks = weekLooks(settings);
  if (!looks.length) return null;
  return (
    <div>
      <h3 className="text-sm font-sans-semibold text-ink">Your week with these times</h3>
      <dl className="mt-2 grid gap-1 text-sm">
        {looks.map(({ day, at }) => (
          <div key={day} className="flex gap-4">
            <dt className="w-10 text-ink-muted">{day}</dt>
            <dd className="tabular-nums text-ink">{at}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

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
      description="We search again by ourselves and add the new companies to your list."
    >
      <div className="grid max-w-xl gap-5">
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
                    {hourText(hour)}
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
            <Limits settings={current} busy={busy} onChange={change} onChangeTime={changeTime} />
            <Week settings={current} />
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
  const { list, current } = useProductChoice(goalId);
  if (list.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  return current ? <Times target={{ goalId, productId: current.id }} /> : null;
}

/** The founder's repeat search: how often, and on which days at what time. */
export function FounderSchedule() {
  const { active } = useGoals();
  return active?.journey === "founder" ? <ForGoal goalId={active.id} /> : null;
}
