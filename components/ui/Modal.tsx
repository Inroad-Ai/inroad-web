"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useMounted } from "@/hooks/useMounted";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";

/**
 * Backdrop + centered panel; on a phone the panel is a sheet at the bottom edge, in
 * reach of a thumb. Escape and a backdrop click both close it; the
 * panel itself stops propagation so a click inside doesn't. Renders nothing
 * while closed rather than hiding via CSS, so a closed modal never traps
 * tab order or announces itself to a screen reader.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const mounted = useMounted();
  const panel = useRef<HTMLDivElement>(null);
  useBodyScrollLock(open);
  useRestoreFocus(open);

  // A field that asked for focus itself keeps it.
  useEffect(() => {
    if (open && mounted && !panel.current?.contains(document.activeElement)) {
      panel.current?.focus();
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  // Drawn at the body, not where it was written. A dialog opened from inside the sidebar would
  // otherwise sit in the sidebar's stacking context and paint underneath the page.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/50 p-4 max-sm:items-end max-sm:p-0"
      onClick={onClose}
    >
      <div
        ref={panel}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        className="max-h-full w-full max-w-md animate-pop-in overflow-y-auto rounded-card bg-surface p-6 shadow-pop outline-none max-sm:max-h-[85dvh] max-sm:max-w-none max-sm:animate-slide-in-up max-sm:rounded-b-none max-sm:p-5 max-sm:pb-[calc(1.25rem+var(--space-safe))]"
      >
        <h2
          id={titleId}
          className="font-display text-lg font-sans-semibold tracking-heading text-ink"
        >
          {title}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
