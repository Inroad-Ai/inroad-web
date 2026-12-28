"use client";

import { createContext, useContext, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useNarrow } from "@/hooks/useNarrow";

import { Ic } from "./kit";

/** The shell's top bar. With one, a page's header is drawn there. */
export const PageHeaderSlot = createContext<HTMLElement | null>(null);

export function PageHeader({
  title,
  icon,
  info,
  actions,
}: {
  title: string;
  /** An icon name from icon-paths, or a node. */
  icon?: ReactNode;
  /** One short sentence about the page, behind an info button. */
  info?: string;
  actions?: ReactNode;
}) {
  const slot = useContext(PageHeaderSlot);
  const infoId = useId();
  // The bar is one row on a phone: buttons go under it, where there is room for their words.
  const below = useNarrow() && slot !== null;

  const content = (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {icon ? (
        <span className="shrink-0 text-accent max-sm:hidden">
          {typeof icon === "string" ? <Ic n={icon} /> : icon}
        </span>
      ) : null}
      <h1 className="truncate text-[17px] font-sans-semibold max-sm:text-base text-ink">{title}</h1>
      {info ? (
        <span className="group relative shrink-0">
          <button
            type="button"
            aria-label="About this page"
            aria-describedby={infoId}
            className="grid h-6 w-6 place-items-center rounded-full text-ink-muted max-sm:-mx-2.5 max-sm:h-11 max-sm:w-11"
          >
            <Ic n="info" size="s" />
          </button>
          <span
            role="tooltip"
            id={infoId}
            className="invisible absolute left-0 top-full z-30 mt-2 w-64 rounded-sm bg-surface p-3 text-xs text-ink-muted shadow-pop group-focus-within:visible group-hover:visible max-sm:fixed max-sm:inset-x-4 max-sm:top-14 max-sm:w-auto"
          >
            {info}
          </span>
        </span>
      ) : null}
      {actions && !below ? (
        <div data-page-actions className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );

  if (!slot) return <div className="mb-5 flex">{content}</div>;
  return (
    <>
      {createPortal(content, slot)}
      {actions && below ? <div className="mb-4 flex flex-wrap gap-2">{actions}</div> : null}
    </>
  );
}
