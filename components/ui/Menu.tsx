"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

import { placeMenu } from "@/lib/menu-placement";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";

export interface MenuItem {
  key: string;
  label: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
}

const TRIGGER_SIZES = {
  sm: "h-8 rounded-sm px-3 text-xs touch:h-11 touch:text-sm",
  md: "h-10 rounded-sm px-4 text-sm touch:h-11",
  icon: "h-10 w-10 justify-center rounded-sm text-sm touch:h-11 touch:w-11",
  /** A square that matches Button's `xs`, for the menu beside one. */
  compact: "h-7 w-7 justify-center rounded-sm text-sm touch:h-11 touch:w-11",
} as const;

interface MenuProps {
  trigger: ReactNode;
  label: string;
  items: MenuItem[];
  disabled?: boolean;
  align?: "left" | "right";
  /** `md` and `icon` match IconButton and the other 40px top-bar controls. */
  size?: keyof typeof TRIGGER_SIZES;
  /** A full-width row that grows with its content, for a trigger that shows a sentence. */
  block?: boolean;
  /** Replaces the built trigger classes, for a trigger with its own look. */
  triggerClassName?: string;
}

/**
 * Not a `<select>`: options render their own visuals (stage badges). Events
 * stop propagating so this can sit inside a clickable card. The list is drawn
 * in a portal with fixed positioning, so a scrolling or overflow-hidden
 * ancestor (a table wrapper) cannot clip it; it flips above the trigger near
 * the bottom of the viewport and closes on scroll, resize, Escape or an
 * outside click.
 */
export function Menu({
  trigger,
  label,
  items,
  disabled = false,
  align = "right",
  size = "sm",
  block = false,
  triggerClassName,
}: MenuProps) {
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState<CSSProperties | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  // Measure once the list is in the DOM, before it paints, then place it.
  useIsomorphicLayoutEffect(() => {
    const trigger = triggerRef.current;
    const list = menuRef.current;
    if (!open || !trigger || !list) {
      setStyle(null);
      return;
    }
    const { top, left } = placeMenu({
      trigger: trigger.getBoundingClientRect(),
      menu: { width: list.offsetWidth, height: list.offsetHeight },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      align,
    });
    setStyle({ top, left });
    list.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')?.focus();
  }, [open, align]);

  useEffect(() => {
    if (!open) return;

    function inside(target: EventTarget | null) {
      return (
        triggerRef.current?.contains(target as Node) || menuRef.current?.contains(target as Node)
      );
    }
    function onPointerDown(event: PointerEvent) {
      if (!inside(event.target)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Only the menu closes, not the drawer or dialog it sits in.
      event.stopPropagation();
      close(true);
    }
    function onScroll(event: Event) {
      // The list scrolling itself is not the page moving away from it.
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onResize() {
      setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  // The list lives outside the trigger in the tab order, so arrows move
  // between items and Tab hands focus back to the trigger and closes.
  function onMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'),
    );
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      buttons[(at + 1) % buttons.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      buttons[(at - 1 + buttons.length) % buttons.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      buttons[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      buttons[buttons.length - 1]?.focus();
    } else if (event.key === "Tab") {
      close(true);
    }
  }

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  return (
    <div
      className="relative"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={
          triggerClassName ??
          (block
            ? "flex w-full items-center justify-between gap-2 rounded-md border border-line-control bg-surface px-3 py-2 text-left text-sm text-ink transition-colors duration-fast hover:border-ink-faint aria-expanded:border-ink disabled:pointer-events-none disabled:opacity-50"
            : `inline-flex items-center gap-1.5 border border-line-strong bg-surface shadow-sm ${TRIGGER_SIZES[size]} font-sans-semibold text-ink-muted transition-colors duration-fast hover:bg-surface-raised hover:text-ink aria-expanded:bg-surface-raised aria-expanded:text-ink disabled:pointer-events-none disabled:opacity-50`)
        }
      >
        {trigger}
      </button>

      {open
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              aria-label={label}
              onKeyDown={onMenuKeyDown}
              // Hidden until placed, so it never flashes at the page corner.
              style={style ?? { top: 0, left: 0, visibility: "hidden" }}
              className="fixed z-50 min-w-56 max-w-popover animate-pop-in sm:max-w-80 rounded-card bg-surface p-2 shadow-pop"
            >
              {items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    close(true);
                    item.onSelect();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2.5 text-left text-sm font-sans-semibold touch:min-h-11 text-ink transition-colors duration-fast hover:bg-surface-raised focus-visible:bg-surface-raised disabled:pointer-events-none disabled:opacity-40"
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
