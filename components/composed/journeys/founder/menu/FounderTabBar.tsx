"use client";

import Link from "next/link";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Ic } from "@/components/ui/kit";

const TAB = "flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-xs";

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

/** The founder's bottom bar on a phone. The space above it keeps the page's end in view. The
 * round button stands above the line, so its label is for screen readers. */
export function FounderTabBar({
  path,
  menuOpen,
  onMore,
}: {
  path: string;
  menuOpen: boolean;
  onMore: () => void;
}) {
  const { show } = useAsk();
  return (
    <div className="md:hidden print:hidden">
      <div aria-hidden className="h-tabbar" />
      <nav
        aria-label="Find customers"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-safe"
      >
        <Tab href="/overview" icon="home" label="Home" path={path} />
        <Tab href="/companies" icon="building" label="Companies" path={path} />
        <button
          type="button"
          onClick={() => show(undefined, { talk: true })}
          aria-label="Talk"
          className="grid h-16 place-items-center"
        >
          <span className="-mt-6 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-hover !text-on-ink shadow-pop transition duration-fast ease-standard active:scale-95">
            <Ic n="mic" size="l" />
          </span>
        </button>
        <Tab href="/deals" icon="kanban" label="Deals" path={path} />
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={onMore}
          className={`${TAB} text-ink-muted`}
        >
          <Ic n="lines" />
          More
        </button>
      </nav>
    </div>
  );
}
