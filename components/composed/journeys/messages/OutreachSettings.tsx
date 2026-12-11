"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";
import {
  CADENCE_MAX,
  useOutreachSettings,
  type Cadence,
  type OutreachSettings as Settings,
  type Tone,
} from "@/lib/workspace/messages";

const CADENCES: Cadence[] = ["Light", "Standard", "Aggressive"];
const TONES: Tone[] = ["Warm", "Direct", "Formal"];
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const CAPS = [5, 10, 20, 30, 50];
const hh = (n: number) => `${String(n).padStart(2, "0")}:00`;

/** The Settings outreach section. Every change is saved as it is made. */
export function OutreachSettings() {
  const [s, setS] = useOutreachSettings();
  const [never, setNever] = useState("");
  const [saved, setSaved] = useState(false);

  const change = (patch: Partial<Settings>) => {
    setS({ ...s, ...patch });
    setSaved(true);
  };

  return (
    <section aria-labelledby="outreach-heading" className="space-y-5">
      <div>
        <h2 id="outreach-heading" className="font-serif text-xl text-ink">
          Outreach
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          How your messages are written and when they go. Changes save as you make them.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Sender name"
          htmlFor="o-name"
          hint="Shown on every message. Blank uses your profile name."
        >
          <Input
            id="o-name"
            value={s.senderName}
            onChange={(e) => change({ senderName: e.target.value })}
          />
        </Field>
        <Field label="Tone" htmlFor="o-tone">
          <Select
            id="o-tone"
            className="w-full"
            value={s.tone}
            onChange={(e) => change({ tone: e.target.value as Tone })}
          >
            {TONES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
        <Field
          label="Follow-up cadence"
          htmlFor="o-cadence"
          hint="The most messages one person gets, the first included. A reply always stops it."
        >
          <Select
            id="o-cadence"
            className="w-full"
            value={s.cadence}
            onChange={(e) => change({ cadence: e.target.value as Cadence })}
          >
            {CADENCES.map((c) => (
              <option key={c} value={c}>
                {c}, up to {CADENCE_MAX[c]}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="New people a day"
          htmlFor="o-cap"
          hint="The most people you start a conversation with each day."
        >
          <Select
            id="o-cap"
            className="w-full"
            value={String(s.perDay)}
            onChange={(e) => change({ perDay: Number(e.target.value) })}
          >
            {CAPS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Sending window starts"
          htmlFor="o-start"
          hint="Weekdays, in the time zone of the person you write to."
        >
          <Select
            id="o-start"
            className="w-full"
            value={String(s.windowStart)}
            onChange={(e) => {
              const v = Number(e.target.value);
              change({ windowStart: v, windowEnd: Math.max(s.windowEnd, v + 1) });
            }}
          >
            {HOURS.slice(0, 23).map((h) => (
              <option key={h} value={h}>
                {hh(h)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Sending window ends" htmlFor="o-end">
          <Select
            id="o-end"
            className="w-full"
            value={String(s.windowEnd)}
            onChange={(e) => change({ windowEnd: Number(e.target.value) })}
          >
            {HOURS.filter((h) => h > s.windowStart).map((h) => (
              <option key={h} value={h}>
                {hh(h)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Signature"
        htmlFor="o-sig"
        hint="Added to the end of drafts. Blank uses your sender name."
      >
        <Textarea
          id="o-sig"
          className="min-h-20"
          value={s.signature}
          onChange={(e) => change({ signature: e.target.value })}
        />
      </Field>

      <ul className="divide-y divide-line rounded-md border border-line">
        <li className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="text-sm text-ink">
            Approve every message
            <span className="block text-xs text-ink-muted">
              Always on. Nothing sends without you.
            </span>
          </span>
          <Switch checked disabled label="Approve every message" onChange={() => undefined} />
        </li>
        <li className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="text-sm text-ink">
            Stop on reply
            <span className="block text-xs text-ink-muted">
              Always on. A reply ends follow-ups.
            </span>
          </span>
          <Switch checked disabled label="Stop on reply" onChange={() => undefined} />
        </li>
      </ul>

      <div>
        <Field
          label="Never contact"
          htmlFor="o-never"
          hint="Names or companies you do not want drafts for."
        >
          <div className="flex gap-2">
            <Input
              id="o-never"
              value={never}
              onChange={(e) => setNever(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && never.trim()) {
                  change({ neverContact: [...s.neverContact, never.trim()] });
                  setNever("");
                }
              }}
            />
            <Button
              variant="quiet"
              size="md"
              disabled={!never.trim()}
              onClick={() => {
                change({ neverContact: [...s.neverContact, never.trim()] });
                setNever("");
              }}
            >
              Add
            </Button>
          </div>
        </Field>
        {s.neverContact.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {s.neverContact.map((n) => (
              <li
                key={n}
                className="flex items-center gap-2 rounded-md bg-ink/5 px-2.5 py-1 text-sm text-ink"
              >
                {n}
                <button
                  type="button"
                  aria-label={`Remove ${n}`}
                  className="text-ink-muted hover:text-ink"
                  onClick={() => change({ neverContact: s.neverContact.filter((x) => x !== n) })}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {saved ? (
        <p role="status" className="text-sm text-success">
          Saved.
        </p>
      ) : null}
    </section>
  );
}
