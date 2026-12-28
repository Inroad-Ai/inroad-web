"use client";

import { useStripScroll } from "@/hooks/useStripScroll";

import type { IconComponent } from "./Icons";

export interface TabItem {
  id: string;
  label: string;
  icon?: IconComponent;
  disabled?: boolean;
  /** A quiet number after the label, for the size of what the tab holds. */
  count?: number;
}

type Variant = "segmented" | "underline";

const LIST: Record<Variant, string> = {
  segmented: "inline-flex max-w-full flex-wrap gap-0.5 rounded-md bg-surface-raised p-1",
  underline: "flex max-w-full flex-wrap gap-1 border-b border-line",
};

const TAB: Record<Variant, string> = {
  segmented:
    "h-8 shrink-0 whitespace-nowrap rounded-sm px-3 font-sans-semibold transition duration-fast ease-standard",
  underline:
    "relative h-10 shrink-0 whitespace-nowrap px-3 font-sans-medium transition-colors duration-fast ease-standard after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full",
};

/** On a phone the tabs share the row in equal columns, so none wraps out of line. */
const PHONE_LIST = {
  2: "max-sm:grid max-sm:grid-cols-2 max-sm:[&>:last-child:nth-child(odd)]:col-span-2",
  3: "max-sm:grid max-sm:grid-cols-3",
} as const;

const ACTIVE: Record<Variant, string> = {
  segmented: "bg-surface text-ink shadow-sm",
  underline: "text-ink after:bg-accent",
};

/** A tab strip only - the caller owns what renders below it, so this stays
 * reusable for anything that needs to switch between a small fixed set of
 * views. `underline` is the quiet text style for page-level views. */
export function Tabs({
  items,
  activeId,
  onChange,
  variant = "segmented",
  scrolls = false,
  phoneColumns,
}: {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: Variant;
  /** One line on a phone that slides sideways, where wrapping would cost rows. */
  scrolls?: boolean;
  phoneColumns?: keyof typeof PHONE_LIST;
}) {
  const strip = useStripScroll<HTMLDivElement>(activeId);
  return (
    <div
      ref={strip}
      role="tablist"
      className={`${LIST[variant]} ${
        phoneColumns
          ? PHONE_LIST[phoneColumns]
          : scrolls
            ? "max-sm:scrollbar-none max-sm:flex-nowrap max-sm:overflow-x-auto"
            : ""
      }`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-on={active}
            disabled={item.disabled}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 font-sans text-sm ${TAB[variant]} ${
              phoneColumns
                ? "touch:h-auto touch:min-h-11 max-sm:justify-center max-sm:whitespace-normal max-sm:px-1 max-sm:text-center"
                : "touch:h-11"
            } ${
              active
                ? ACTIVE[variant]
                : item.disabled
                  ? "cursor-not-allowed text-ink-faint/60"
                  : "text-ink-muted hover:text-ink"
            }`}
          >
            {item.icon ? <item.icon /> : null}
            {item.label}
            {item.count !== undefined ? (
              <span className="text-xs text-ink-faint">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
