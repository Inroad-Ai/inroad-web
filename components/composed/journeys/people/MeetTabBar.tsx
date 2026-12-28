"use client";

import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { menuCounts } from "@/lib/data/meet-menu";
import { useMeetMenu } from "@/lib/data/use-meet-menu";
import { meetTab, MEET_TABS, type MeetTab } from "@/lib/journeys/meet-tabs";

const TAB =
  "relative flex min-h-12 min-w-11 flex-auto flex-col items-center justify-center gap-0.5 px-1 text-xs";
const look = (on: boolean) => (on ? "font-sans-semibold !text-accent" : "!text-ink-muted");

function Tab({ tab, on, waiting }: { tab: MeetTab; on: boolean; waiting: number }) {
  return (
    <Link href={tab.href} aria-current={on ? "page" : undefined} className={`${TAB} ${look(on)}`}>
      <span className="relative">
        <Ic n={tab.icon} />
        {waiting ? (
          <span
            aria-hidden
            className="absolute -top-1.5 left-3 min-w-4 rounded-full bg-accent px-1 text-center text-2xs text-on-ink"
          >
            {waiting > 99 ? "99+" : waiting}
          </span>
        ) : null}
      </span>
      {tab.label}
      {waiting ? <span className="sr-only">, {waiting} to read</span> : null}
    </Link>
  );
}

/** Meet people's bottom bar on a phone. The space above it keeps the page's end in view. */
export function MeetTabBar({
  goalId,
  path,
  menuOpen,
  onMore,
}: {
  goalId: string;
  path: string;
  menuOpen: boolean;
  onMore: () => void;
}) {
  const menu = useMeetMenu(goalId);
  const messages = menu ? menuCounts(menu.people).messages : 0;
  const current = meetTab(path);
  return (
    <div className="md:hidden">
      <div aria-hidden className="h-tabbar" />
      <nav
        aria-label="Meet people"
        className="fixed inset-x-0 bottom-0 z-30 !flex border-t border-line bg-surface px-1 pb-safe"
      >
        {MEET_TABS.map((tab) => (
          <Tab
            key={tab.href}
            tab={tab}
            on={current === tab.href}
            waiting={tab.href === "/messages" ? messages : 0}
          />
        ))}
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={onMore}
          className={`${TAB} ${look(current === null)}`}
        >
          <span>
            <Ic n="lines" />
          </span>
          More
        </button>
      </nav>
    </div>
  );
}
