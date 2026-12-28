"use client";

import Link from "next/link";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Ic } from "@/components/ui/kit";

const TAB = "flex min-h-11 flex-col items-center justify-center gap-0.5 text-xs";

function Tab({
  href,
  icon,
  label,
  path,
}: {
  href: string;
  icon: string;
  label: string;
  path: string;
}) {
  const on = path === href || path.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`${TAB} ${on ? "font-sans-semibold !text-accent" : "!text-ink-muted"}`}
    >
      <Ic n={icon} />
      {label}
    </Link>
  );
}

/** The founder's bottom bar on a phone. The space above it keeps the page's end in view. */
export function FounderTabBar({ path, onMore }: { path: string; onMore: () => void }) {
  const { show } = useAsk();
  return (
    <div className="md:hidden">
      <div aria-hidden className="h-20" />
      <nav
        aria-label="Find customers"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface py-1"
      >
        <Tab href="/overview" icon="home" label="Home" path={path} />
        <Tab href="/companies" icon="building" label="Companies" path={path} />
        <button
          type="button"
          onClick={() => show(undefined, { talk: true })}
          className={`${TAB} text-ink-muted`}
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-subtle text-accent">
            <Ic n="mic" />
          </span>
          Talk
        </button>
        <Tab href="/deals" icon="kanban" label="Deals" path={path} />
        <button type="button" onClick={onMore} className={`${TAB} text-ink-muted`}>
          <Ic n="lines" />
          More
        </button>
      </nav>
    </div>
  );
}
