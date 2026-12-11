"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { Drawer } from "@/components/ui/Drawer";
import { Ic } from "@/components/ui/kit";
import { useLinkIntercept } from "@/hooks/useLinkIntercept";
import { personById } from "@/lib/workspace/fixtures";

import { IntroduceBody } from "./IntroducePage";

/** A link to the ways of connecting with one person, as `/contacts/ID/introduce`. */
const INTRODUCE_LINK = /^\/contacts\/([\w-]+)\/introduce$/;

/**
 * "How to connect" opens in a drawer over the person or company you were looking at, so choosing a
 * way to reach them never costs your place. The full page stays for a new tab or a direct link.
 */
export function IntroduceProvider({ children }: { children: ReactNode }) {
  const [personId, setPersonId] = useState<string | null>(null);
  const open = useCallback((id: string) => setPersonId(id), []);
  useLinkIntercept(INTRODUCE_LINK, open);

  // A link inside the drawer takes the person to another page, so the drawer closes behind them.
  const pathname = usePathname();
  useEffect(() => setPersonId(null), [pathname]);

  const person = personId ? personById(personId) : null;

  return (
    <>
      {children}
      <Drawer
        open={personId !== null}
        onClose={() => setPersonId(null)}
        label="How to connect"
        side="right"
      >
        <div className="flex h-full flex-col">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-5">
            <h2 className="truncate font-sans-semibold text-ink">
              {person ? `How to connect with ${person.name}` : "How to connect"}
            </h2>
            <button
              type="button"
              aria-label="Close"
              className="ml-auto rounded-sm p-1 text-ink-muted hover:text-ink"
              onClick={() => setPersonId(null)}
            >
              <Ic n="x" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <p className="mb-4 text-sm text-ink-muted">
              Three ways. Pick the one you are comfortable with.
            </p>
            {personId ? (
              <IntroduceBody key={personId} id={personId} onSent={() => undefined} />
            ) : null}
          </div>
        </div>
      </Drawer>
    </>
  );
}
