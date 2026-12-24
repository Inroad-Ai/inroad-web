"use client";

import { useEffect } from "react";

import { spaceHeld } from "@/lib/ledger/actions-tour";
import { openOverlay, uiStore } from "@/lib/ledger/ui-store";

const HOLD_MS = 350;
const USES_SPACE =
  "button, input, textarea, select, summary, [contenteditable='true'], [role='button']";

/** Holding Space opens voice from any page. Letting go ends the sentence. */
export function useHoldSpace() {
  useEffect(() => {
    let timer: number | undefined;
    const onDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.ctrlKey || event.metaKey || event.altKey) return;
      const { overlay, panel, dialog } = uiStore.get();
      if (overlay || panel || dialog) return;
      if (event.target instanceof Element && event.target.closest(USES_SPACE)) return;
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      timer = window.setTimeout(() => {
        spaceHeld.set(true);
        openOverlay("voice");
      }, HOLD_MS);
    };
    const letGo = () => {
      window.clearTimeout(timer);
      spaceHeld.set(false);
    };
    const onUp = (event: KeyboardEvent) => {
      if (event.code === "Space") letGo();
    };
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    window.addEventListener("blur", letGo);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", letGo);
    };
  }, []);
}
