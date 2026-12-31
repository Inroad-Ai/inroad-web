"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useMounted } from "@/hooks/useMounted";
import { usePanelWidth } from "@/hooks/usePanelWidth";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";
import { PANEL_MIN } from "@/lib/panel-width";

const SIZES = { read: "max-w-4xl", work: "max-w-6xl" } as const;

/**
 * Backdrop + panel pinned to one edge. Same close behaviour as Modal
 * (Escape, backdrop click), and it renders nothing while closed so a closed
 * drawer never traps tab order. Modal is a centred dialog, which is the
 * wrong shape for navigation or for editing beside the page. `side="right"`
 * is the wide editing panel; the default is the narrow navigation drawer.
 */
export function Drawer({
  open,
  onClose,
  label,
  side = "left",
  wide = false,
  size,
  resizable,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: "left" | "right";
  /** A right drawer that holds a workspace of its own, such as a conversation with a history rail. */
  wide?: boolean;
  /** Two sides next to each other: `read` for one record, `work` for work followed as it runs. */
  size?: "read" | "work";
  /** Names the kind of panel, so its left edge can be dragged and the width is remembered. */
  resizable?: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const { width, dragging, edge } = usePanelWidth(
    resizable ?? "",
    () => panelRef.current?.offsetWidth ?? PANEL_MIN,
  );

  useEscapeKey(open, onClose);
  useBodyScrollLock(open);
  useRestoreFocus(open);

  useEffect(() => {
    if (open && mounted) panelRef.current?.focus();
  }, [open, mounted]);

  if (!open || !mounted) return null;

  const right = side === "right";
  const sized = right && resizable !== undefined;

  return createPortal(
    <div
      className={`fixed inset-0 z-50 bg-scrim/50 ${right ? "flex justify-end" : ""}`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        style={sized && width !== null ? { maxWidth: width } : undefined}
        className={
          right
            ? `relative h-full w-full ${size ? SIZES[size] : wide ? "max-w-2xl" : "max-w-panel"} animate-slide-in-right border-l border-line bg-surface pb-safe shadow-pop outline-none`
            : "h-full w-72 max-w-drawer animate-slide-in-left rounded-r-card bg-surface pb-safe shadow-pop outline-none"
        }
      >
        {sized ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Width of this panel. Use the left and right arrow keys."
            aria-valuemin={PANEL_MIN}
            aria-valuenow={width ?? undefined}
            tabIndex={0}
            title="Drag to change the width. Double click to undo."
            className={`group absolute inset-y-0 -left-1.5 z-20 flex w-3 cursor-ew-resize touch-none items-center justify-center outline-none max-lg:hidden ${dragging ? "select-none" : ""}`}
            {...edge}
          >
            <span
              className={`h-12 w-1 rounded-full transition-colors duration-fast group-hover:bg-accent group-focus-visible:bg-accent ${dragging ? "bg-accent" : "bg-line-strong"}`}
            />
          </div>
        ) : null}
        {children}
      </div>
    </div>,
    document.body,
  );
}
