"use client";

import Link from "next/link";

import { IconButton } from "@/components/ui/IconButton";
import { Ic } from "@/components/ui/kit";
import { Panel } from "@/components/ui/Panel";

import { useLastVisited } from "./hooks";

/** The last Explore page the person had open. */
export function ContinueRow() {
  const { last, forget } = useLastVisited();
  if (!last) return null;
  return (
    <Panel title="Continue">
      <div className="flex items-center justify-between gap-3 text-sm">
        <Link
          href={last.href}
          className="min-w-0 flex-1 truncate py-2 text-ink hover:underline hover:underline-offset-4"
        >
          {last.label}
        </Link>
        <IconButton label="Remove this suggestion" onClick={forget}>
          <Ic n="x" size="s" />
        </IconButton>
      </div>
    </Panel>
  );
}

export function WhereFrom() {
  return (
    <p className="text-xs text-ink-muted">
      Everything here comes from public sources Introlee reads: company websites, job boards, news
      and investor pages.
    </p>
  );
}
