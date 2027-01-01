"use client";

import { FEATURES } from "@/lib/features";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { AskPanel } from "./AskPanel";

interface AskControls {
  open: boolean;
  /** Opens the panel. With a question, it starts a new conversation and asks it.
   * With talk, it opens listening, where the browser can. */
  show: (question?: string, options?: { talk?: boolean }) => void;
  hide: () => void;
}

const AskContext = createContext<AskControls | null>(null);

export function useAsk(): AskControls {
  const value = useContext(AskContext);
  if (!value) throw new Error("useAsk needs an AskProvider above it.");
  return value;
}

/** Holds the open state for Ask IntroLee and renders the panel once for the whole app. */
export function AskProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [seed, setSeed] = useState<{ question: string; key: number } | null>(null);

  const [talk, setTalk] = useState(false);
  const show = useCallback((question?: string, options?: { talk?: boolean }) => {
    if (question) setSeed({ question, key: Date.now() });
    setTalk(Boolean(options?.talk));
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setTalk(false);
    setOpen(false);
  }, []);

  // Ctrl or Cmd + J opens the panel from anywhere in the app.
  useEffect(() => {
    if (!FEATURES.askInroad) return;
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key?.toLowerCase() === "j") {
        event.preventDefault();
        setOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const controls = useMemo(() => ({ open, show, hide }), [open, show, hide]);

  return (
    <AskContext.Provider value={controls}>
      {children}
      <AskPanel open={open} onClose={hide} seed={seed} talk={talk} onTalk={setTalk} />
    </AskContext.Provider>
  );
}
