"use client";

import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";

import { useSaved, type SaveInput } from "./hooks";

export interface Crumb {
  label: string;
  href?: string;
}

/** The trail shown on every explore page. */
export function Trail({ crumbs }: { crumbs: Crumb[] }) {
  const all: Crumb[] = [{ label: "Explore", href: "/explore" }, ...crumbs];
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-ink-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={c.label} className="flex items-center gap-2">
              {c.href && !last ? (
                <Link href={c.href} className="underline underline-offset-4 hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-ink" : ""}>
                  {c.label}
                </span>
              )}
              {last ? null : <span aria-hidden>/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Saves or unsaves one item. The state is kept per user. */
export function SaveButton({
  item,
  size = "sm",
  follow = false,
}: {
  item: SaveInput;
  size?: "xs" | "sm";
  /** Problems and industries: saving one puts its news on Home. */
  follow?: boolean;
}) {
  const { isSaved, toggle, failedFor } = useSaved();
  const saved = isSaved(item.id);
  const failed = failedFor(item.id, item.kind);
  const label = follow ? (saved ? "Following" : "Follow") : saved ? "Saved" : "Save";
  const button = (
    <Button
      variant="quiet"
      size={size}
      className="border-solid"
      aria-pressed={saved}
      aria-label={`${label} ${item.label}`}
      icon={<Ic n={saved ? "check" : "star"} size="s" />}
      onClick={() => toggle(item)}
    >
      {label}
    </Button>
  );
  if (!failed) return button;
  return (
    <div className="flex flex-col items-end gap-1">
      {button}
      <Notice size="xs">
        {failed === "full"
          ? "Your saved list is full. Remove some to save more."
          : failed === "save"
            ? `${follow ? "Could not follow" : "Could not save"} ${item.label}. Try again.`
            : `${follow ? "Could not unfollow" : "Could not remove"} ${item.label}. Try again.`}
      </Notice>
    </div>
  );
}

export const companyItem = (id: string, name: string): SaveInput => ({
  id: `company:${id}`,
  kind: "Company",
  label: name,
  href: `/companies/${id}`,
});
