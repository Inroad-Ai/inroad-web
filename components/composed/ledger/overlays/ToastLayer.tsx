"use client";

import { useEffect } from "react";

import { usePathname } from "next/navigation";

import { isPipelineKey } from "@/lib/ledger/routes";
import { toastTime } from "@/lib/ledger/settings-choices";
import { settingsStores } from "@/lib/ledger/settings-store";
import { hideToast, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

export function ToastLayer() {
  const toast = useStore(uiStore).toast;
  const key = usePathname().split("/")[2] ?? "";
  useEffect(() => {
    if (!toast) return;
    const chosen = isPipelineKey(key) ? settingsStores.of(key).get().undoTime : "";
    const timer = window.setTimeout(hideToast, toastTime(toast.text, chosen));
    return () => window.clearTimeout(timer);
  }, [toast, key]);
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
