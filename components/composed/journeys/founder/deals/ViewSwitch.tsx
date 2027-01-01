import Link from "next/link";

/** The board, or the same cards in one list. */
export function ViewSwitch({ list }: { list: boolean }) {
  const views = [
    { href: "/deals", label: "By stage", on: !list },
    { href: "/deals?view=list", label: "As a list", on: list },
  ];
  return (
    <nav aria-label="View" className="flex gap-0.5 rounded-md bg-surface-raised p-1 text-sm">
      {views.map((view) => (
        <Link
          key={view.label}
          href={view.href}
          replace
          scroll={false}
          aria-current={view.on ? "page" : undefined}
          className={`inline-flex h-8 items-center whitespace-nowrap rounded-sm px-3 max-sm:h-11 ${
            view.on ? "bg-paper font-sans-semibold text-ink shadow-sm" : "text-ink-muted"
          }`}
        >
          {view.label}
        </Link>
      ))}
    </nav>
  );
}
