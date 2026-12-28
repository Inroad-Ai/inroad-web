"use client";

import Link from "next/link";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { NavCount } from "@/components/composed/journeys/explore/NavCount";
import { FounderNavCount } from "@/components/composed/journeys/founder/menu/FounderMenu";
import { SoonTag } from "@/components/composed/journeys/founder/SoonTag";
import { FounderDayCount } from "@/components/composed/journeys/founder/menu/TaskCounts";
import { MeetNavCount } from "@/components/composed/journeys/people/MeetMenu";
import { Ic } from "@/components/ui/kit";
import type { NavGroup } from "@/lib/journeys/config";

/** The grouped menu in the side rail. */
export function SideNav({
  groups,
  path,
  query,
  unread,
  onNavigate,
}: {
  groups: NavGroup[];
  path: string;
  query: URLSearchParams;
  unread: number;
  onNavigate: () => void;
}) {
  const { show } = useAsk();

  return (
    <>
      {groups.map((group, index) => (
        <div key={group.title ?? index}>
          {group.title ? <p className="gl">{group.title}</p> : null}
          {group.items.map((item) => {
            if (item.action === "ask") {
              return (
                <button
                  key={item.label}
                  type="button"
                  className="ni"
                  onClick={() => {
                    onNavigate();
                    show();
                  }}
                >
                  <Ic n={item.icon} size="s" />
                  {item.label}
                </button>
              );
            }
            if (item.soon) {
              return (
                <span key={item.label} className="ni">
                  <Ic n={item.icon} size="s" />
                  {item.label}
                  <span className="n ml-auto">
                    <SoonTag />
                  </span>
                </span>
              );
            }
            const on = item.match(path, query);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={on ? "ni on" : "ni"}
                aria-current={on ? "page" : undefined}
                onClick={onNavigate}
              >
                <Ic n={item.icon} size="s" />
                {item.label}
                {item.count === "saved" || item.count === "follows" ? (
                  <NavCount of={item.count} />
                ) : item.count === "founder-companies" ||
                  item.count === "founder-emails" ||
                  item.count === "founder-deals" ? (
                  <FounderNavCount of={item.count} />
                ) : item.count === "founder-tasks" || item.count === "founder-notices" ? (
                  <FounderDayCount of={item.count} />
                ) : item.count ? (
                  <MeetNavCount of={item.count} />
                ) : null}
                {item.href === "/notifications" && !item.count && unread > 0 ? (
                  <span className="n red">
                    {unread > 99 ? "99+" : unread}
                    <span className="sr-only"> waiting for you</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}
