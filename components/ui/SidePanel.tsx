"use client";

import type { ReactNode } from "react";

import { Drawer } from "./Drawer";
import { IconButton } from "./IconButton";
import { Ic } from "./kit";

/** Every panel that opens from the right. A person can make it wider or narrower, and each
 * size keeps its own width. Put a `PanelFrame` inside, also while it loads. */
export function SidePanel({
  open = true,
  onClose,
  label,
  size = "form",
  children,
}: {
  open?: boolean;
  onClose: () => void;
  /** Names the panel for screen readers. */
  label: string;
  /** `form` for a few questions or filters, `read` for one record, `work` for work as it runs. */
  size?: "form" | "read" | "work";
  children: ReactNode;
}) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      label={label}
      side="right"
      size={size === "form" ? undefined : size}
      resizable={size}
    >
      {children}
    </Drawer>
  );
}

/** A panel's header and footer stay put and only the middle scrolls. */
export function PanelFrame({
  title,
  sub,
  lead,
  tools,
  onClose,
  footer,
  children,
}: {
  title: ReactNode;
  sub?: ReactNode;
  /** An icon or a logo before the title. */
  lead?: ReactNode;
  /** Buttons before Close, such as next and previous. */
  tools?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col">
      <header className="flex items-start gap-3 border-b border-line px-4 py-3 sm:px-6">
        {lead}
        <div className="min-w-0 flex-1 self-center">
          <h2 className="line-clamp-2 text-lg font-sans-semibold leading-snug text-ink">{title}</h2>
          {sub ? <div className="text-sm text-ink-muted">{sub}</div> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {tools}
          <IconButton label="Close" onClick={onClose}>
            <Ic n="x" size="s" />
          </IconButton>
        </div>
      </header>
      {/* What stays put in here rests on the header, over the space around the content. */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-4 [--scroll-gap:1rem] [--sticky-top:-1rem] sm:p-6 sm:[--sticky-top:-1.5rem]">
        <div className="measured min-w-0">{children}</div>
      </div>
      {footer ? (
        <footer className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 sm:px-6">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
