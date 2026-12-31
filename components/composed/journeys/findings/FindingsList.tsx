"use client";

import { motion, useReducedMotion } from "framer-motion";

import { Badge } from "@/components/ui/Badge";
import { Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";
import type { SeenFinding } from "@/lib/journeys/research";

import { FindingDetail } from "./FindingDetail";
import { FindingMark } from "./FindingMark";

const WAITING_ROWS = 3;

function WaitingRow() {
  return (
    <li aria-hidden className="flex min-h-16 items-center gap-3 px-4 py-3">
      <Skeleton className="h-8 w-8 shrink-0" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </li>
  );
}

function Row({
  finding,
  open,
  busy,
  onOpen,
}: {
  finding: SeenFinding;
  open: boolean;
  busy: boolean;
  onOpen: () => void;
}) {
  const still = useReducedMotion();
  return (
    <motion.li
      layout={still ? false : "position"}
      initial={still ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative ${open ? "bg-accent-subtle" : "bg-surface"}`}
    >
      {open || finding.fresh ? (
        <span
          aria-hidden
          className={`absolute inset-y-0 left-0 w-1 ${open ? "bg-accent" : "bg-success"}`}
        />
      ) : null}
      <button
        type="button"
        aria-current={open || undefined}
        onClick={onOpen}
        className="flex min-h-16 w-full items-start gap-3 px-4 py-3 text-left text-sm hover:bg-surface-raised"
      >
        <FindingMark finding={finding} />
        <span className="min-w-0 flex-1">
          <span className="block break-words font-sans-semibold text-ink">{finding.name}</span>
          {finding.role || finding.industry ? (
            <span className="block truncate text-ink-muted">
              {finding.role || finding.industry}
            </span>
          ) : null}
          <span
            className={`block break-words text-ink ${open ? "max-lg:hidden" : ""} line-clamp-1`}
          >
            {finding.detail}
          </span>
        </span>
        {finding.fresh ? <Badge tone="success">New</Badge> : null}
        <span aria-hidden className="mt-1 shrink-0 text-ink-muted">
          <Ic n="chev" size="s" />
        </span>
      </button>
      {/* Beside the list where there is room, under its row on a phone. */}
      {open ? (
        <div className="px-4 pb-4 lg:hidden">
          <FindingDetail finding={finding} busy={busy} />
        </div>
      ) : null}
    </motion.li>
  );
}

/** The results, the newest first. What this run found stands apart from what was there. */
export function FindingsList({
  list,
  openId,
  busy,
  onOpen,
}: {
  list: SeenFinding[];
  openId: string | null;
  busy: boolean;
  onOpen: (id: string) => void;
}) {
  const found = list.filter((f) => f.fresh);
  const before = list.filter((f) => !f.fresh);
  const waiting = busy ? Math.max(1, WAITING_ROWS - found.length) : 0;
  const rows = (items: SeenFinding[]) =>
    items.map((finding) => (
      <Row
        key={finding.id}
        finding={finding}
        open={finding.id === openId}
        busy={busy}
        onOpen={() => onOpen(finding.id)}
      />
    ));
  return (
    <>
      {found.length || waiting ? (
        <ul className="divide-y divide-line border-t border-line">
          {rows(found)}
          {Array.from({ length: waiting }, (_, i) => (
            <WaitingRow key={`waiting-${i}`} />
          ))}
        </ul>
      ) : null}
      {before.length ? (
        <>
          {found.length || waiting ? (
            <h3 className="border-t border-line bg-side px-4 py-2 text-xs font-sans-medium text-ink-muted">
              Found earlier
            </h3>
          ) : null}
          <ul className="divide-y divide-line border-t border-line">{rows(before)}</ul>
        </>
      ) : null}
    </>
  );
}
