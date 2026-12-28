import type { ProfileNavItem } from "./ProfileSectionNav";

/** Phone only: a row of links that stays under the top bar while the sections
 * stack below it, so the last one is a tap away and not a long scroll. */
export function ProfileSectionJump({ items }: { items: readonly ProfileNavItem[] }) {
  return (
    <nav
      aria-label="Jump to a section"
      className="sticky top-topbar z-10 -mx-gutter border-b border-line bg-surface sm:hidden"
    >
      <ul className="flex overflow-x-auto px-2 [scrollbar-width:none]">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              className="flex h-11 items-center px-3 text-sm font-sans-medium text-ink-muted -outline-offset-2"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
