"use client";

import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";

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
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(item.id);
  const label = follow ? (saved ? "Following" : "Follow") : saved ? "Saved" : "Save";
  return (
    <Button
      variant="quiet"
      size={size}
      aria-pressed={saved}
      icon={<Ic n={saved ? "check" : "star"} size="s" />}
      onClick={() => toggle(item)}
    >
      {label}
    </Button>
  );
}

export const companyItem = (id: string, name: string): SaveInput => ({
  id: `company:${id}`,
  kind: "Company",
  label: name,
  href: `/companies/${id}`,
});
