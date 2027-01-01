"use client";

import { useCallback, useEffect, useState, type KeyboardEvent, type PointerEvent } from "react";

import { readStorage, removeStorage, writeStorage } from "@/lib/browser-storage";
import { clampPanel, panelAfterKey, savedPanel } from "@/lib/panel-width";

/** The width a person gave a kind of side panel, kept for next time. Null until they change it.
 * `edge` goes on the handle: drag it, use the arrow keys, or double click to undo. */
export function usePanelWidth(id: string, widthNow: () => number) {
  const key = `inroad:panel:${id}`;
  const [width, setWidth] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const fit = () => {
      const kept = savedPanel(readStorage(key));
      setWidth(kept === null ? null : clampPanel(kept, window.innerWidth));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [key]);

  const keep = useCallback(
    (next: number) => {
      setWidth(next);
      writeStorage(key, String(next));
    },
    [key],
  );

  const edge = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (dragging) setWidth(clampPanel(window.innerWidth - event.clientX, window.innerWidth));
    },
    onPointerUp: () => {
      if (dragging && width !== null) keep(width);
      setDragging(false);
    },
    onPointerCancel: () => setDragging(false),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const next = panelAfterKey(event.key, width ?? widthNow(), window.innerWidth);
      if (next === null) return;
      event.preventDefault();
      keep(next);
    },
    onDoubleClick: () => {
      removeStorage(key);
      setWidth(null);
    },
  };
  return { width, dragging, edge };
}
