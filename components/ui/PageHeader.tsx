"use client";

import { createContext, useContext, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useNarrow } from "@/hooks/useNarrow";

import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Ic } from "./kit";

/** The shell's top bar. With one, a page's header is drawn there. */
export const PageHeaderSlot = createContext<HTMLElement | null>(null);

export function PageHeader({
  title,
  icon,
  info,
  actions,
  compact = false,
  back,
}: {
  title: string;
  /** An icon name from icon-paths, or a node. */
  icon?: ReactNode;
  /** One short sentence about the page, behind an info button. */
  info?: string;
  actions?: ReactNode;
  /** The actions shrink to icons on a phone, so they stay in the bar there. */
  compact?: boolean;
  /** Where Back goes, or what it does. Only an arrow on a phone. */
  back?: string | (() => void);
}) {
  const slot = useContext(PageHeaderSlot);
  const infoId = useId();
  // The bar is one row on a phone: buttons go under it, where there is room for their words.
  const narrow = useNarrow() && slot !== null;
  const below = narrow && !compact;
  const backTo = typeof back === "string" ? { href: back } : { onClick: back };

  const arrow = (
    <span aria-hidden className="rotate-180">
      <Ic n="arrow" size="s" />
    </span>
  );

  const content = (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {back && narrow ? (
        <IconButton label="Back" {...backTo}>
          {arrow}
        </IconButton>
      ) : back ? (
        <Button size="sm" variant="quiet" icon={arrow} {...backTo}>
          Back
        </Button>
      ) : null}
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
            className="relative grid h-6 w-6 place-items-center rounded-full text-ink-muted touch:after:absolute touch:after:-inset-2.5 touch:after:content-['']"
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
