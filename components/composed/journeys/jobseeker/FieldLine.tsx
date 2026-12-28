"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Choices } from "@/components/composed/journeys/jobseeker/Choices";
import type { Profile, Readiness, ReadinessAnswers } from "@/lib/api-client/client";

const MAX_SPECIALTIES = 6;

/** The field we search in, how we know it, and the details that matter in
 * it (specialty, shifts). Always editable here, not only while a question
 * asks for it, because a wrong field means the wrong questions. */
export function FieldLine({
  readiness,
  profile,
  disabled,
  onSave,
}: {
  readiness: Readiness;
  profile: Profile | null;
  disabled: boolean;
  onSave: (body: ReadinessAnswers) => Promise<boolean>;
}) {
  const field = readiness.field ?? null;
  const [editing, setEditing] = useState(false);
  const [key, setKey] = useState(field?.key ?? "");
  const [specialties, setSpecialties] = useState<string[]>(profile?.specialties ?? []);
  const [shifts, setShifts] = useState<string[]>(profile?.shifts ?? []);

  function open() {
    setKey(field?.key ?? "");
    setSpecialties(profile?.specialties ?? []);
    setShifts(profile?.shifts ?? []);
    setEditing(true);
  }

  async function save() {
    const body: ReadinessAnswers = {};
    const changed = key !== (field?.key ?? "");
    if (changed) {
      // The old field's specialties and shifts do not carry over: the new
      // field asks for its own once it is saved.
      body.field = key || null;
      body.specialties = [];
      body.shifts = [];
    } else {
      if (field?.specialties.length) body.specialties = specialties;
      if (field?.asks_shifts) body.shifts = shifts as NonNullable<ReadinessAnswers["shifts"]>;
    }
    if (await onSave(body)) setEditing(false);
  }

  const details = [
    ...(profile?.specialties ?? []),
    ...(readiness.shift_options ?? [])
      .filter((o) => profile?.shifts?.includes(o.value as never))
      .map((o) => `${o.label} shifts`),
  ];

  if (!editing) {
    return (
      <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink">
        {field ? (
          <>
            Field: <span className="font-sans-semibold">{field.label}</span>
            <span className="text-ink-muted">
              {field.source === "chosen" ? "(you picked this)" : "(read from your job titles)"}
            </span>
            {details.length ? <span className="text-ink-muted">· {details.join(", ")}</span> : null}
          </>
        ) : (
          <span className="text-ink-muted">We could not tell your field from your job titles.</span>
        )}
        <Button
          variant="ghost"
          size="xs"
          className="max-sm:h-11"
          onClick={open}
          disabled={disabled}
        >
          {field ? "Change" : "Pick your field"}
        </Button>
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-3 rounded-md border border-line p-3">
      <Field label="Your field" htmlFor="readiness-field-edit">
        <Select
          id="readiness-field-edit"
          className="w-full"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        >
          <option value="">Work it out from my job titles</option>
          {(readiness.field_options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
      {field && key === field.key && field.specialties.length ? (
        <Choices
          legend="Your specialty"
          options={field.specialties.map((s) => ({ value: s, label: s }))}
          selected={specialties}
          limit={MAX_SPECIALTIES}
          onChange={setSpecialties}
        />
      ) : null}
      {field && key === field.key && field.asks_shifts ? (
        <Choices
          legend="Shifts you can work"
          options={readiness.shift_options ?? []}
          selected={shifts}
          onChange={setShifts}
        />
      ) : null}
      <div className="flex gap-2">
        <Button size="sm" className="max-sm:h-11" onClick={save} disabled={disabled}>
          Save
        </Button>
        <Button variant="ghost" size="sm" className="max-sm:h-11" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
