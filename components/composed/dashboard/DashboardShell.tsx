"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { hasProductNav, navFor, type NavItem } from "@/lib/journeys/config";
import { rememberJourney, useLastJourney } from "@/lib/journeys/last-journey";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import { useSignOut } from "@/hooks/useSignOut";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { ResearchRunsProvider } from "@/lib/research-runs";

import { FEATURES } from "@/lib/features";
import { AskButton } from "@/components/composed/ask/AskButton";
import { WriteProvider } from "@/components/composed/journeys/messages/WriteDrawer";
import { AskProvider } from "@/components/composed/ask/AskProvider";
import { ReadinessNotice } from "@/components/composed/journeys/jobseeker/ReadinessNotice";
import { CommandPalette } from "./command-palette/CommandPalette";
import { useCommandPalette } from "./command-palette/useCommandPalette";
import { GoalSwitcher } from "./GoalSwitcher";
import { ProductMenu } from "./ProductMenu";
import { ThemeMenu } from "./ThemeMenu";
import { Av, Ic } from "@/components/ui/kit";
import { MenuIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { useFollows, useSaved } from "@/components/composed/journeys/explore/hooks";

const TITLES: [string, string][] = [
  ["/overview", "Home"],
  ["/research", "Discover"],
  ["/opportunities", "Discover"],
  ["/explore/people", "People"],
  ["/explore/primer", "Learn"],
  ["/saved", "Saved"],
  ["/explore", "Discover"],
  ["/product/new", "Add a product"],
  ["/product", "Your product"],
  ["/contacts", "People"],
  ["/people", "People"],
  ["/companies/pipeline", "Stages"],
  ["/companies", "Companies"],
  ["/messages", "Messages"],
  ["/projects", "Projects"],
  ["/profile", "Profile"],
  ["/coach", "Coach"],
  ["/settings", "Settings"],
  ["/integrations", "Connections"],
  ["/notifications", "Notifications"],
];

/** Founders name the header after their own areas, so Companies reads as Customers. */
/** Mounted only beside items that show a count, so other journeys read nothing. */
function NavCount({ of }: { of: "saved" | "follows" }) {
  return of === "saved" ? <SavedCount /> : <FollowsCount />;
}

function SavedCount() {
  const { counts } = useSaved();
  return counts.total ? <span className="n">{counts.total}</span> : null;
}

function FollowsCount() {
  const { follows } = useFollows();
  return follows.length ? <span className="n">{follows.length}</span> : null;
}

function titleFor(path: string, founderNav: NavItem[] | null): string {
  // PDF 10: an industry's people page is titled People, its primer Learn.
  if (/^\/explore\/[^/]+\/people/.test(path)) return "People";
  if (/^\/explore\/[^/]+\/primer/.test(path)) return "Learn";
  const fromNav = path.startsWith("/product")
    ? undefined
    : founderNav?.find((item) => item.match(path))?.label;
  return fromNav ?? TITLES.find(([prefix]) => path.startsWith(prefix))?.[1] ?? "";
}
export function DashboardShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const palette = useCommandPalette();
  const { signOut, signingOut } = useSignOut();
  const [navOpen, setNavOpen] = useState(false);
  const { fullName } = useCurrentUser();
  const { journey, active, goalsLoaded, goalsFailed } = useGoals();
  const lastJourney = useLastJourney();
  const navJourney = goalsLoaded || goalsFailed ? journey : lastJourney;
  const nav = navJourney ? navFor(navJourney) : null;
  const productNav = navJourney ? hasProductNav(navJourney) : false;
  const activeJourney = active?.journey;
  useEffect(() => {
    if (goalsLoaded && activeJourney) rememberJourney(activeJourney);
  }, [goalsLoaded, activeJourney]);
  const unread = useUnreadNotifications();
  const initials = fullName
    ? fullName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <ResearchRunsProvider>
      <WriteProvider>
        <AskProvider>
          <div className="dash ui-quiet">
            <div className="shell">
              {navOpen ? (
                <button
                  type="button"
                  aria-label="Close menu"
                  className="scrim"
                  onClick={() => setNavOpen(false)}
                />
              ) : null}
              <aside className={`side ${navOpen ? "open" : ""}`} aria-label="Main">
                <Link href="/overview" className="brand" aria-label="Inroad home">
                  <Logo />
                </Link>
                <GoalSwitcher onNavigate={() => setNavOpen(false)} />
                <button
                  type="button"
                  className="ni"
                  style={{ marginBottom: 6, color: "rgb(var(--color-ink-faint))" }}
                  onClick={() => {
                    setNavOpen(false);
                    palette.openPalette();
                  }}
                >
                  <Ic n="search" size="s" />
                  Search
                  <span className="kbd" style={{ marginLeft: "auto" }}>
                    Ctrl K
                  </span>
                </button>
                <nav>
                  {!nav ? (
                    <div className="ni-wait" aria-hidden>
                      {[0, 1, 2, 3].map((row) => (
                        <span key={row} />
                      ))}
                    </div>
                  ) : null}
                  {(nav ? [nav.main, nav.you] : []).map((items, group) => (
                    <div key={group}>
                      <div style={{ height: 6 }} />
                      {items.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          className={`ni ${item.match(path) ? "on" : ""}`}
                          aria-current={item.match(path) ? "page" : undefined}
                          onClick={() => setNavOpen(false)}
                        >
                          <Ic n={item.icon} size="s" />
                          {item.label}
                          {item.count ? <NavCount of={item.count} /> : null}
                        </Link>
                      ))}
                    </div>
                  ))}
                </nav>
                <div className="me">
                  <Av i={initials} c={2} size="xs" />
                  <Link href="/profile" className="sm m">
                    {fullName || "Your profile"}
                  </Link>
                  <span className="sp" />
                  <button
                    type="button"
                    className="xs faint"
                    onClick={signOut}
                    disabled={signingOut}
                    style={{ cursor: "pointer" }}
                  >
                    {signingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              </aside>

              <div className="main">
                <header className="top">
                  <button
                    type="button"
                    className="iconb menu"
                    aria-label="Open menu"
                    onClick={() => setNavOpen(true)}
                  >
                    <MenuIcon className="h-[18px] w-[18px]" />
                  </button>
                  <div className="crumb">
                    <b>{titleFor(path, productNav && nav ? nav.main : null)}</b>
                  </div>
                  <span className="sp" />
                  {productNav ? <ProductMenu /> : null}
                  {FEATURES.askInroad ? <AskButton /> : null}
                  <ThemeMenu />
                  <Link
                    href="/notifications"
                    className="iconb"
                    aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
                  >
                    <Ic n="bell" />
                    {unread > 0 ? <span className="bd">{unread > 99 ? "99+" : unread}</span> : null}
                  </Link>
                </header>
                <main id="main-content" className="content">
                  <ReadinessNotice />
                  {children}
                </main>
              </div>
            </div>
          </div>
          <CommandPalette open={palette.open} onClose={palette.closePalette} />
        </AskProvider>
      </WriteProvider>
    </ResearchRunsProvider>
  );
}
