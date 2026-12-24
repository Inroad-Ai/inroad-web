"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";

import { closePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

interface PopoverProps {
  id: string;
  /** The button that opens it. The popover sits under it and gives focus back to it. */
  anchor: RefObject<HTMLElement | null>;
  align?: "start" | "end";
  className?: string;
  label?: string;
  children: ReactNode;
}

const FOCUSABLE =
  "button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function Popover(props: PopoverProps) {
  const open = useStore(uiStore).popover === props.id;
  return open ? <OpenPopover {...props} /> : null;
}

function OpenPopover({ anchor, align = "start", className = "", label, children }: PopoverProps) {
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const place = () => {
      const from = anchor.current?.getBoundingClientRect();
      const self = box.current;
      if (!from || !self) return;
      const size = self.getBoundingClientRect();
      const x =
        align === "end"
          ? from.right - size.width
          : Math.min(from.left, innerWidth - size.width - 12);
      const below = from.bottom + 6;
      const y =
        below + size.height > innerHeight - 8 ? Math.max(8, from.top - size.height - 6) : below;
      self.style.left = `${Math.max(8, x)}px`;
      self.style.top = `${y}px`;
    };
    place();
    const self = box.current;
    const watcher = new ResizeObserver(place);
    if (self) watcher.observe(self);
    window.addEventListener("resize", place);
    return () => {
      watcher.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [anchor, align]);

  useEffect(() => {
    const button = anchor.current;
    box.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
    return () => {
      if (document.activeElement === document.body || !document.activeElement) {
        button?.focus({ preventScroll: true });
      }
    };
  }, [anchor]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closePopover();
      anchor.current?.focus();
      return;
    }
    const typing = event.target instanceof HTMLInputElement && event.target.type === "text";
    if ((event.key !== "ArrowDown" && event.key !== "ArrowUp") || typing) return;
    event.preventDefault();
    const stops = [...(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    stops[(at + step + stops.length) % stops.length]?.focus();
  };

  return (
    <>
      <div className="ovt" onClick={closePopover} />
      <div className="popw" ref={box} onKeyDown={onKeyDown}>
        <div className={`pm ${className}`.trim()} role="group" aria-label={label}>
          {children}
        </div>
      </div>
    </>
  );
}
