"use client";

import { AutomaticWorkNote } from "@/components/composed/dashboard/settings/AutomaticWorkNote";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { ProductRef } from "@/lib/data/founder";
import {
  changeSearchSettings,
  useAction,
  useSearchSettings,
} from "@/lib/data/founder-search-controls";

/** Asks to hear about a company a later search finds. */
export function TellMe({ target }: { target: ProductRef }) {
  const settings = useSearchSettings(target);
  const { run, busy, error } = useAction();
  const watching = settings.status === "ready" && settings.data.watching;
  const often = settings.status === "ready" ? settings.data.frequency : "off";
  const set = (next: boolean) => void run(() => changeSearchSettings(target, { watching: next }));
  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        className="max-sm:min-h-11"
        loading={busy}
        disabled={settings.status !== "ready"}
        aria-pressed={watching}
        onClick={() => set(!watching)}
      >
        {watching ? "Stop telling me" : "Tell me when one shows up"}
      </Button>
      {watching ? (
        <Notice tone="success" className="basis-full">
          {often === "off"
            ? "We will show it on Home after your next search. Choose on Home how often we look."
            : `We look again every ${often === "daily" ? "day" : "week"} and show it on Home.`}
        </Notice>
      ) : null}
      {watching && often !== "off" ? <AutomaticWorkNote className="basis-full" /> : null}
      {error ? <Notice className="basis-full">{error}</Notice> : null}
    </>
  );
}
