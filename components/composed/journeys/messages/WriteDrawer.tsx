"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { Drawer } from "@/components/ui/Drawer";
import { Ic } from "@/components/ui/kit";
import { useLinkIntercept } from "@/hooks/useLinkIntercept";

import { LivePersonEditor } from "./LivePersonEditor";

interface WriteControls {
  /** Opens the quick-write drawer for one person, without leaving the page. */
  open: (personId: string) => void;
}

const WriteContext = createContext<WriteControls | null>(null);

export function useWrite(): WriteControls {
  const value = useContext(WriteContext);
  if (!value) throw new Error("useWrite needs a WriteProvider above it.");
  return value;
}

/** A link to the write screen for one person, as `/messages/new?person=ID`. */
const WRITE_LINK = /^\/messages\/new\?person=([\w-]+)$/;

/**
 * Writing to someone opens a drawer over the current page instead of a new screen. Every link to
 * `/messages/new?person=ID` is caught here, so each place that offers "Write" behaves the same.
 */
export function WriteProvider({ children }: { children: ReactNode }) {
  const [personId, setPersonId] = useState<string | null>(null);

  const open = useCallback((id: string) => setPersonId(id), []);
  const close = useCallback(() => setPersonId(null), []);

  useLinkIntercept(WRITE_LINK, open);

  // A link inside the drawer takes the person to another page, so the drawer closes behind them.
  const pathname = usePathname();
  useEffect(() => setPersonId(null), [pathname]);

  const controls = useMemo(() => ({ open }), [open]);

  return (
    <WriteContext.Provider value={controls}>
      {children}
      <Drawer open={personId !== null} onClose={close} label="Write a message" side="right">
        <div className="flex h-full flex-col">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-5">
            <h2 className="font-sans-semibold text-ink">Write</h2>
            <span className="hidden text-xs text-ink-muted sm:inline">
              Nothing sends without your approval.
            </span>
            <button
              type="button"
              aria-label="Close"
              className="ml-auto rounded-sm p-1 text-ink-muted hover:text-ink"
              onClick={close}
            >
              <Ic n="x" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {personId ? <LivePersonEditor key={personId} personId={personId} compact /> : null}
          </div>
        </div>
      </Drawer>
    </WriteContext.Provider>
  );
}
