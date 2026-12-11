"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Ic } from "@/components/ui/kit";

import { DraftEditor } from "./WritePage";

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
 * `/messages/new?person=ID` is caught here, so each place that offers "Write" behaves the same. A
 * modified click (new tab) and a page load still reach the full writing page.
 */
export function WriteProvider({ children }: { children: ReactNode }) {
  const [personId, setPersonId] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const open = useCallback((id: string) => {
    setSentTo(null);
    setPersonId(id);
  }, []);
  const close = useCallback(() => setPersonId(null), []);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      const match = WRITE_LINK.exec(link?.getAttribute("href") ?? "");
      if (!match) return;
      event.preventDefault();
      event.stopPropagation();
      open(match[1]);
    }
    // Capture phase, so the router never sees the click.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [open]);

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
            {sentTo ? (
              <div role="status" className="animate-fade-in">
                <p className="font-sans-semibold text-ink">Your draft to {sentTo} is in Review.</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Nothing has been sent. Approve it in Review when you are ready.
                </p>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" href="/messages/review" onClick={close}>
                    Open Review
                  </Button>
                  <Button size="sm" variant="quiet" onClick={close}>
                    Stay here
                  </Button>
                </div>
              </div>
            ) : personId ? (
              <DraftEditor key={personId} personId={personId} compact onSubmitted={setSentTo} />
            ) : null}
          </div>
        </div>
      </Drawer>
    </WriteContext.Provider>
  );
}
