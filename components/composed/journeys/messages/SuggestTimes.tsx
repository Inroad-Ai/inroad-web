"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";

interface Slot {
  id: string;
  mine: string;
  theirs: string;
}

/** Three weekday slots at 14:00 UTC, shown in both time zones. */
function slots(theirTz: string): Slot[] {
  const out: Slot[] = [];
  const day = new Date();
  day.setUTCHours(14, 0, 0, 0);
  while (out.length < 3) {
    day.setUTCDate(day.getUTCDate() + 1);
    const dow = day.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    const fmt = (tz?: string) =>
      new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tz,
        timeZoneName: "short",
      }).format(day);
    out.push({ id: day.toISOString(), mine: fmt(), theirs: fmt(theirTz) });
  }
  return out;
}

/** PE-08: three slots in both time zones and an editable reply. Pressing Send is the approval. */
export function SuggestTimes({
  name,
  tz = "UTC",
  onSend,
}: {
  name: string;
  tz?: string;
  onSend: (text: string) => void;
}) {
  const options = useMemo(() => slots(tz), [tz]);
  const [picked, setPicked] = useState<string[]>(() => options.map((o) => o.id));
  const [custom, setCustom] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const draft = useMemo(() => {
    const lines = options
      .filter((o) => picked.includes(o.id))
      .map((o) => `- ${o.theirs} (${o.mine} for me)`)
      .join("\n");
    return `Hi ${name.split(" ")[0]},\n\nThank you for replying. These times could work for a 20 minute call:\n\n${lines}\n\nIf none suit you, tell me what does and I will fit around it.`;
  }, [options, picked, name]);
  const text = custom ?? draft;

  if (done) {
    return (
      <p role="status" className="rounded-md bg-success-subtle px-4 py-3 text-sm text-success">
        Reply sent with {picked.length} suggested times. It is saved in the thread as you sent it.
      </p>
    );
  }

  return (
    <div className="rounded-md border border-line-strong p-4">
      <h3 className="font-serif text-lg text-ink">Suggest times</h3>
      <p className="mt-1 text-sm text-ink-muted">
        Each time is shown in their time zone and yours. Untick any that do not suit you.
      </p>
      <ul className="mt-3 space-y-2">
        {options.map((o) => (
          <li key={o.id}>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                className="mt-1"
                checked={picked.includes(o.id)}
                onChange={(e) => {
                  setCustom(null);
                  setPicked((p) => (e.target.checked ? [...p, o.id] : p.filter((x) => x !== o.id)));
                }}
              />
              <span>
                <span className="font-sans-semibold">{o.theirs}</span>
                <span className="block text-xs text-ink-muted">{o.mine} for you</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <Field label="Your reply" htmlFor="times-reply" hint="You can change every word.">
          <Textarea
            id="times-reply"
            className="min-h-40"
            value={text}
            onChange={(e) => setCustom(e.target.value)}
          />
        </Field>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          disabled={picked.length === 0 || !text.trim()}
          onClick={() => {
            onSend(text);
            setDone(true);
          }}
        >
          Send reply
        </Button>
        <span className="text-xs text-ink-muted">Nothing is sent until you press Send.</span>
      </div>
    </div>
  );
}
