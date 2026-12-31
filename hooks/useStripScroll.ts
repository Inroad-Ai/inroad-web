"use client";

import { useRef } from "react";

import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

/** For a strip that scrolls sideways on a phone: keeps the chosen item in view. Moves the
 * strip only, never the page. */
export function useStripScroll<T extends HTMLElement>(activeId: string) {
  const strip = useRef<T>(null);
  useIsomorphicLayoutEffect(() => {
    const box = strip.current;
    const item = box?.querySelector<HTMLElement>("[data-on=true]");
    if (!box || !item || box.scrollWidth <= box.clientWidth) return;
    const gap = item.getBoundingClientRect().left - box.getBoundingClientRect().left;
    box.scrollLeft += gap - (box.clientWidth - item.offsetWidth) / 2;
  }, [activeId]);
  return strip;
}
