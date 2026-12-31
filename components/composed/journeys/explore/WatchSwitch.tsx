"use client";

import { Notice } from "@/components/ui/Notice";
import { Switch } from "@/components/ui/Switch";
import type { ExploreCompany } from "@/lib/data/explore";

import { useSaved, type SaveInput } from "./hooks";

/** Watching a company is saving it: the same list, so Home shows its news. */
export const watchItem = (company: ExploreCompany, slug: string): SaveInput => ({
  id: `company:${company.key}`,
  kind: "Company",
  label: company.name,
  href: `/explore/${slug}/companies`,
});

export function WatchSwitch({ company, slug }: { company: ExploreCompany; slug: string }) {
  const { status, isSaved, toggle, failedFor } = useSaved();
  const item = watchItem(company, slug);
  const failed = failedFor(item.id, item.kind);
  return (
    <div className="flex flex-col items-start gap-1">
      <Switch
        checked={isSaved(item.id)}
        disabled={status !== "ready"}
        label={`Watch ${company.name}`}
        onChange={() => toggle(item)}
      />
      {failed ? (
        <Notice size="xs">
          {failed === "full" ? "Your list is full. Remove some first." : "Not saved. Try again."}
        </Notice>
      ) : null}
    </div>
  );
}
