"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useMounted } from "@/hooks/useMounted";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";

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
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();

  useEscapeKey(open, onClose);
  useBodyScrollLock(open);
  useRestoreFocus(open);

  useEffect(() => {
    if (open && mounted) panelRef.current?.focus();
  }, [open, mounted]);

  if (!open || !mounted) return null;

  const right = side === "right";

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
        className={
          right
            ? `h-full w-full ${size ? SIZES[size] : wide ? "max-w-2xl" : "max-w-panel"} animate-slide-in-right border-l border-line bg-surface pb-safe shadow-pop outline-none`
            : "h-full w-72 max-w-drawer animate-slide-in-left rounded-r-card bg-surface pb-safe shadow-pop outline-none"
        }
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
