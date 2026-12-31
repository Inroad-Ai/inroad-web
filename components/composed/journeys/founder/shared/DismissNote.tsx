"use client";

import { useEffect, useState, type ReactNode } from "react";

import { IconButton } from "@/components/ui/IconButton";
import { Ic } from "@/components/ui/kit";

const keyOf = (id: string) => `founder-note:${id}`;

/** A note the founder can put away. It stays away on this device until its `id` changes. */
export function DismissNote({
  id,
  children,
  action,
}: {
  id: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    try {
      setShown(localStorage.getItem(keyOf(id)) === null);
    } catch {
      setShown(true);
    }
  }, [id]);
  if (!shown) return null;
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-side py-2 pl-4 pr-2 text-sm">
      <span className="text-accent">
        <Ic n="info" size="s" />
      </span>
      <div className="min-w-0 flex-1 py-1 text-ink">{children}</div>
      {action}
      <IconButton
        label="Hide this note"
        onClick={() => {
          setShown(false);
          try {
            localStorage.setItem(keyOf(id), "1");
          } catch {
            // Hidden until the page is opened again.
          }
        }}
      >
        <Ic n="x" size="s" />
      </IconButton>
    </div>
  );
}
