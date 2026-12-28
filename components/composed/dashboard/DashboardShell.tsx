"use client";

import { HeldSendsBar } from "@/components/composed/outreach/HeldSendsBar";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useEmptyAreas } from "@/lib/data/empty-areas";
import { hasProductNav, navFor } from "@/lib/journeys/config";
import { rememberJourney, useLastJourney } from "@/lib/journeys/last-journey";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { invalidate } from "@/lib/data/use-live";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";
import { useSignOut } from "@/hooks/useSignOut";
import { NeedsYouContext, useNeedsYouSource } from "@/lib/data/needs-you";
import { ResearchRunsProvider } from "@/lib/research-runs";

import { FEATURES } from "@/lib/features";
import { AskButton } from "@/components/composed/ask/AskButton";
import { AskProvider } from "@/components/composed/ask/AskProvider";
import { FounderTabBar } from "@/components/composed/journeys/founder/menu/FounderTabBar";
import { MeetTabBar } from "@/components/composed/journeys/people/MeetTabBar";
import { ReadinessNotice } from "@/components/composed/journeys/jobseeker/ReadinessNotice";
import { CommandPalette } from "./command-palette/CommandPalette";
import { useCommandPalette } from "./command-palette/useCommandPalette";
import { GoalSwitcher } from "./GoalSwitcher";
import { usePhone } from "@/hooks/useNarrow";
import { ProductMenu } from "./ProductMenu";
import { SideNav } from "./SideNav";
import { Avatar } from "@/components/ui/Avatar";
import { Ic } from "@/components/ui/kit";
import { MenuIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { Menu } from "@/components/ui/Menu";
import { PageHeaderSlot } from "@/components/ui/PageHeader";

/** Longer prefixes first: the first match names the page when no menu item does. */
const TITLES: [string, string][] = [
  ["/product/new", "Add a product"],
  ["/product", "Your product"],
  ["/companies", "Companies"],
  ["/overview", "Home"],
  ["/research", "Discover"],
  ["/explore", "Discover"],
  ["/goal", "Discover"],
  ["/saved", "Saved"],
  ["/contacts", "People"],
  ["/compare", "Side by side"],
  ["/conversations", "Conversations"],
  ["/connections", "How you are connected"],
  ["/introduction", "Your introduction"],
  ["/writing", "How we write"],
  ["/messages", "Messages"],
  ["/applications", "Applications"],
  ["/resume", "Your resume"],
  ["/skills", "What jobs ask for"],
  ["/live", "Live work"],
  ["/reports", "Reports"],
  ["/history", "History"],
  ["/rules", "How we choose"],
  ["/projects", "Projects"],
  ["/profile", "What Inroad knows"],
  ["/settings", "Settings"],
  ["/integrations", "Connections"],
  ["/notifications", "Notifications"],
  ["/tasks", "Tasks"],
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const query = useSearchParams();
  const phone = usePhone();
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const palette = useCommandPalette();
  const { signOut, signingOut } = useSignOut();
  const [navOpen, setNavOpen] = useState(false);
  const { fullName } = useCurrentUser();
  const { journey, active, goalsLoaded, goalsFailed } = useGoals();
  const lastJourney = useLastJourney();
  const navJourney = goalsLoaded || goalsFailed ? journey : lastJourney;
  const emptyAreas = useEmptyAreas(navJourney, path);
  const nav = navJourney ? navFor(navJourney, emptyAreas) : null;
  const productNav = navJourney ? hasProductNav(navJourney) : false;
  // Nothing under here works without the goals, so say so once rather than let each page
  // sit on "Loading" or come up blank. A later failed reload leaves the page as it is.
  const [everLoaded, setEverLoaded] = useState(false);
  if (goalsLoaded && !everLoaded) setEverLoaded(true);
  const unreachable = goalsFailed && !everLoaded;
  const activeJourney = active?.journey;
  useEffect(() => {
    if (goalsLoaded && activeJourney) rememberJourney(activeJourney);
  }, [goalsLoaded, activeJourney]);
  const needsYou = useNeedsYouSource(path);
  const current = nav
    ?.flatMap((group) => group.items)
    .find((item) => !item.action && !item.soon && item.match(path, query));
  const title =
    path === "/product/new"
      ? "Add a product"
      : (current?.label ?? TITLES.find(([prefix]) => path.startsWith(prefix))?.[1] ?? "");
  const closeNav = () => setNavOpen(false);
  const side = useRef<HTMLElement>(null);
  useEscapeKey(navOpen, closeNav);
  useBodyScrollLock(navOpen);
  useRestoreFocus(navOpen);
  useEffect(() => {
    if (navOpen) side.current?.focus();
  }, [navOpen]);

  return (
    <ResearchRunsProvider>
      <AskProvider>
        {/* The menu's own word for the page. Dashboard routes set no title of their own. */}
        <title>{title ? `${title} - Inroad` : "Inroad"}</title>
        <div className="dash">
          <div className="shell">
            {navOpen ? (
              <button
                type="button"
                aria-label="Close menu"
                className="scrim"
                onClick={() => setNavOpen(false)}
              />
            ) : null}
            <aside
              ref={side}
              tabIndex={-1}
              className={`side ${navOpen ? "open" : ""}`}
              aria-label="Main"
            >
              <Link href="/overview" className="brand" aria-label="Inroad home">
                <Logo />
              </Link>
              <button
                type="button"
                className="quick"
                onClick={() => {
                  closeNav();
                  palette.openPalette();
                }}
              >
                <Ic n="zap" size="s" />
                Quick actions
                <span className="kbd">Ctrl K</span>
              </button>
              <GoalSwitcher onNavigate={closeNav} />
              <nav>
                {nav ? (
                  <SideNav
                    groups={nav}
                    path={path}
                    query={query}
                    unread={needsYou.total}
                    onNavigate={closeNav}
                  />
                ) : (
                  <div className="ni-wait" aria-hidden>
                    {[0, 1, 2, 3].map((row) => (
                      <span key={row} />
                    ))}
                  </div>
                )}
              </nav>
              <div className="me">
                <Avatar name={fullName || "You"} size="sm" />
                <Link href="/profile" className="sm m" onClick={closeNav}>
                  {fullName || "Your profile"}
                </Link>
                <Link href="/settings" aria-label="Settings" className="iconb" onClick={closeNav}>
                  <Ic n="sliders" />
                </Link>
                <Menu
                  label="Account"
                  size="compact"
                  trigger={<span aria-hidden>...</span>}
                  items={[
                    {
                      key: "sign-out",
                      label: signingOut ? "Signing out..." : "Sign out",
                      disabled: signingOut,
                      onSelect: signOut,
                    },
                  ]}
                />
              </div>
            </aside>

            <div className="main">
              <header className="top">
                <button
                  type="button"
                  className={`iconb menu ${activeJourney === "meet_people" ? "max-md:!hidden" : ""}`}
                  aria-label="Open menu"
                  onClick={() => setNavOpen(true)}
                >
                  <MenuIcon className="h-[18px] w-[18px]" />
                </button>
                <div className="crumb">
                  {current ? <Ic n={current.icon} size="s" /> : null}
                  <b>{title}</b>
                </div>
                <div ref={setSlot} className="page-slot" />
                <span className="sp" />
                {productNav && !phone ? (
                  <div data-product-menu>
                    <ProductMenu />
                  </div>
                ) : null}
                {FEATURES.askInroad ? <AskButton /> : null}
              </header>
              <main id="main-content" className="content">
                {/* A phone's bar has room for the title and Ask, not for this too. */}
                {productNav && phone ? (
                  <div className="mb-4 flex">
                    <ProductMenu align="left" />
                  </div>
                ) : null}
                {unreachable ? (
                  <ErrorBlock what="your workspace" onRetry={() => invalidate("")} />
                ) : (
                  <>
                    <ReadinessNotice />
                    <NeedsYouContext.Provider value={needsYou}>
                      <PageHeaderSlot.Provider value={slot}>{children}</PageHeaderSlot.Provider>
                    </NeedsYouContext.Provider>
                  </>
                )}
              </main>
              {activeJourney === "founder" ? (
                <FounderTabBar path={path} onMore={() => setNavOpen(true)} />
              ) : null}
              {active?.journey === "meet_people" ? (
                <MeetTabBar
                  goalId={active.id}
                  path={path}
                  menuOpen={navOpen}
                  onMore={() => setNavOpen(true)}
                />
              ) : null}
            </div>
          </div>
        </div>
        <HeldSendsBar />
        <CommandPalette open={palette.open} onClose={palette.closePalette} />
      </AskProvider>
    </ResearchRunsProvider>
  );
}
