"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { saveContactEmail } from "@/lib/data/founder-outreach";

/** For a customer with no address: the founder types one they know. It is kept as not checked. */
export function AddEmail({ goalId, personId }: { goalId: string; personId: string }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await saveContactEmail(goalId, personId, value.trim());
    } catch {
      setError("That does not look like an email address. Check it and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-ink-muted">We found no email. Add one if you know it.</p>
      <div className="flex flex-wrap items-end gap-2">
        <Field label="Email address" htmlFor="founder-add-email">
          <Input
            id="founder-add-email"
            type="email"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </Field>
        <Button variant="quiet" size="sm" loading={busy} disabled={!value.trim()} onClick={save}>
          Save address
        </Button>
      </div>
      {error ? (
        <Notice tone="error" boxed>
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
