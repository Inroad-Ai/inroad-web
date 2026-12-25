"use client";

import { useEffect } from "react";
import type { RefObject } from "react";

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])";

const FIELD =
  "input:not([disabled]):not([type='checkbox']):not([type='radio']):not([type='file']):not([type='hidden']), textarea:not([disabled])";

/** Keeps the keyboard inside a layer while it is open, and puts focus back when it closes. */
export function useFocusTrap(box: RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const self = box.current;
    const first =
      self?.querySelector<HTMLElement>("[data-autofocus]") ??
      self?.querySelector<HTMLElement>(FIELD) ??
      self?.querySelector<HTMLElement>(FOCUSABLE);
    if (self && !self.contains(document.activeElement)) first?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, [box]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const stops = [...(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
        (stop) => stop.offsetParent !== null,
      );
      const first = stops[0];
      const last = stops.at(-1);
      if (!first || !last) return;
      const active = document.activeElement;
      const outside = !box.current?.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [box, onClose]);
}
