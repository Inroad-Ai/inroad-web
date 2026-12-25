"use client";

import { usePathname } from "next/navigation";

import { isPipelineKey } from "@/lib/ledger/routes";
import { toastTime } from "@/lib/ledger/settings-choices";
import { settingsStores } from "@/lib/ledger/settings-store";
import { uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { ToastNote } from "./ToastNote";

export function ToastLayer() {
  const toast = useStore(uiStore).toast;
  const key = usePathname().split("/")[2] ?? "";
  const chosen = isPipelineKey(key) ? settingsStores.of(key).get().undoTime : "";
  return (
    <div role="status" aria-live="polite">
      {toast ? (
        <ToastNote
          key={toast.id}
          text={toast.text}
          undo={toast.undo}
          time={toastTime(toast.text, chosen, Boolean(toast.undo))}
        />
      ) : null}
    </div>
  );
}
