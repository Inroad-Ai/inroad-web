/** The four places Meet people goes most, for the phone's bottom bar. The rest is under More. */

export interface MeetTab {
  href: string;
  label: string;
  icon: string;
  /** Other addresses that belong to the same place. */
  also?: string[];
}

export const MEET_TABS: MeetTab[] = [
  { href: "/overview", label: "Home", icon: "home", also: ["/findings"] },
  { href: "/contacts", label: "People", icon: "users", also: ["/compare"] },
  { href: "/messages", label: "Messages", icon: "mail" },
  { href: "/conversations", label: "Conversations", icon: "kanban" },
];

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/** The tab an address belongs to, or null when it is one of the pages under More. */
export function meetTab(path: string): string | null {
  const tab = MEET_TABS.find(({ href, also }) =>
    [href, ...(also ?? [])].some((prefix) => under(path, prefix)),
  );
  return tab?.href ?? null;
}
