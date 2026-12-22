"use client";

import { useEffect } from "react";

/**
 * Catches a plain click on any link whose href matches `pattern` and hands the first capture group
 * to `handler`, so an action can open over the current page. A modified click (new tab) and a page
 * load are left alone, and still reach the full page.
 */
export function useLinkIntercept(pattern: RegExp, handler: (id: string) => void) {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      const match = pattern.exec(link?.getAttribute("href") ?? "");
      if (!match) return;
      event.preventDefault();
      // Capture phase, so the router never sees the click.
      event.stopPropagation();
      handler(match[1]);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pattern, handler]);
}
