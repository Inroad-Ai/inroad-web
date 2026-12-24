"use client";

import { useEffect } from "react";

import { hideToast, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

const SHOW_FOR = 6000;

export function ToastLayer() {
  const toast = useStore(uiStore).toast;
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(hideToast, SHOW_FOR);
    return () => window.clearTimeout(timer);
  }, [toast]);
  return (
    <div role="status" aria-live="polite">
      {toast ? (
        <div className="tst" key={toast.id}>
          <span>{toast.text}</span>
          {toast.undo ? (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                hideToast();
              }}
            >
              Undo
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
