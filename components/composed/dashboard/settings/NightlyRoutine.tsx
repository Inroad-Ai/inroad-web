"use client";

import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { useSettings } from "@/hooks/useSettings";

import { SettingRow } from "./SettingRow";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const LIMITS = [5, 10, 20, 30, 50];
const FALLBACK_ZONES = ["UTC"];

const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

function timeZones(current: string): string[] {
  const all =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : FALLBACK_ZONES;
  return all.includes(current) ? all : [current, ...all];
}

/** Off by default. It only writes drafts; whether any is sent follows the sending mode. */
export function NightlyRoutine() {
  const { settings, loading, saving, error, update } = useSettings();
  const routine = settings?.routine;

  return (
    <div className="space-y-5">
      <SettingRow
        label="Write drafts at a set time"
        hint={
          routine?.enabled
            ? "On. Each day at your time, Inroad drafts first messages to your fresh contacts, up to the limit below."
            : "Off. Drafts are written only when you ask."
        }
      >
        {loading || !routine ? (
          error ? null : (
            <Skeleton className="h-6 w-11 rounded-full" />
          )
        ) : (
          <Switch
            checked={routine.enabled}
            disabled={saving}
            label="Write drafts at a set time"
            onChange={(enabled) => update({ routine: { enabled } })}
          />
        )}
      </SettingRow>

      {routine?.enabled ? (
        <div className="grid gap-4 sm:grid-cols-3" aria-busy={saving}>
          <Field label="Time" htmlFor="routine-hour">
            <Select
              id="routine-hour"
              className="w-full"
              value={routine.hour}
              disabled={saving}
              onChange={(event) => update({ routine: { hour: Number(event.target.value) } })}
            >
              {HOURS.map((hour) => (
                <option key={hour} value={hour}>
                  {hourLabel(hour)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Time zone" htmlFor="routine-zone">
            <Select
              id="routine-zone"
              className="w-full"
              value={routine.timezone}
              disabled={saving}
              onChange={(event) => update({ routine: { timezone: event.target.value } })}
            >
              {timeZones(routine.timezone).map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Drafts per day" htmlFor="routine-limit">
            <Select
              id="routine-limit"
              className="w-full"
              value={routine.daily_limit}
              disabled={saving}
              onChange={(event) => update({ routine: { daily_limit: Number(event.target.value) } })}
            >
              {LIMITS.map((limit) => (
                <option key={limit} value={limit}>
                  {limit}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      ) : null}

      {error ? (
        <Notice size="xs" className="mt-3">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
