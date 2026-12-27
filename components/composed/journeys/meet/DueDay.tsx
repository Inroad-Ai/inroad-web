"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

/** Sets the day a promise is due. */
export function DueDay({
  text,
  due,
  busy,
  onSave,
}: {
  text: string;
  due: string | null;
  busy: boolean;
  onSave: (day: string | null) => void;
}) {
  const [day, setDay] = useState<string | null>(null);

  if (day === null) {
    return (
      <Button
        type="button"
        size="xs"
        variant="ghost"
        className="ml-12 max-sm:h-11"
        aria-label={`${due ? "Change" : "Set"} the day for ${text}`}
        onClick={() => setDay(due ?? "")}
      >
        {due ? "Change the day" : "Set a day"}
      </Button>
    );
  }
  return (
    <form
      className="ml-12 flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(day || null);
        setDay(null);
      }}
    >
      <Input
        type="date"
        className="w-44"
        aria-label={`Day for ${text}`}
        value={day}
        onChange={(event) => setDay(event.target.value)}
      />
      <Button type="submit" size="sm" className="max-sm:h-11" disabled={busy}>
        Save
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="max-sm:h-11"
        onClick={() => setDay(null)}
      >
        Cancel
      </Button>
    </form>
  );
}
