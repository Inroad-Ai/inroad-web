"use client";

import { HeldSendsBar } from "@/components/composed/outreach/HeldSendsBar";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { useEmptyAreas } from "@/lib/data/empty-areas";
import { hasProductNav, navFor } from "@/lib/journeys/config";
import { rememberJourney, useLastJourney } from "@/lib/journeys/last-journey";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { invalidate } from "@/lib/data/use-live";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import { NeedsYouContext, useNeedsYouSource } from "@/lib/data/needs-you";
import { ResearchRunsProvider } from "@/lib/research-runs";

import { FEATURES } from "@/lib/features";
import { AskButton } from "@/components/composed/ask/AskButton";
import { AskProvider } from "@/components/composed/ask/AskProvider";
import { LaunchProvider } from "@/components/composed/journeys/founder/launch/LaunchProvider";
import { FounderTabBar } from "@/components/composed/journeys/founder/menu/FounderTabBar";
import { MeetTabBar } from "@/components/composed/journeys/people/MeetTabBar";
import { ReadinessNotice } from "@/components/composed/journeys/jobseeker/ReadinessNotice";
import { CommandPalette } from "./command-palette/CommandPalette";
import { useCommandPalette } from "./command-palette/useCommandPalette";
import { GoalSwitcher } from "./GoalSwitcher";
import { useNarrow, usePhone } from "@/hooks/useNarrow";
import { PaymentPrompt } from "./PaymentPrompt";
import { ProductMenu } from "./ProductMenu";
import { SideNav } from "./SideNav";
import { SideRail } from "./SideRail";
import { WorkFinishedNotices } from "./WorkFinishedNotices";
import { Ic } from "@/components/ui/kit";
import { MenuIcon } from "@/components/ui/Icons";
import { PageHeaderSlot } from "@/components/ui/PageHeader";

/** Longer prefixes first: the first match names the page when no menu item does. */
const TITLES: [string, string][] = [
  ["/product/new", "Find customers for a product"],
  ["/campaigns", "Campaigns"],
  ["/product", "Your product"],
  ["/companies", "Companies"],
  ["/overview", "Home"],
  ["/research", "Discover"],
  ["/findings", "Research results"],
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
  ["/profile", "What Introlee knows"],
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
  const [navOpen, setNavOpen] = useState(false);
  const drawerOpen = useNarrow() && navOpen;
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
      ? "Find customers for a product"
      : (current?.label ?? TITLES.find(([prefix]) => path.startsWith(prefix))?.[1] ?? "");
  const closeNav = useCallback(() => setNavOpen(false), []);
  // A founder's phone has the bar at the bottom, so the menu opens from there alone.
  const tabbed = navJourney === "founder";

  return (
    <ResearchRunsProvider>
      <AskProvider>
        <LaunchProvider>
          {/* The menu's own word for the page. Dashboard routes set no title of their own. */}
          <title>{title ? `${title} - Introlee` : "Introlee"}</title>
          <div className="dash">
            <div className="shell" data-tabbed={tabbed || undefined}>
              <SideRail
                drawerOpen={drawerOpen}
                onClose={closeNav}
                fullName={fullName}
                onQuickActions={() => {
                  closeNav();
                  palette.openPalette();
                }}
              >
                <GoalSwitcher onNavigate={closeNav} />
                {productNav && phone ? (
                  <div className="mb-3 px-2">
                    <ProductMenu align="left" onNavigate={closeNav} />
                  </div>
                ) : null}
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
              </SideRail>

              <div className="main" inert={drawerOpen}>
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
                  {FEATURES.askInroad ? <AskButton talkBelow={tabbed} /> : null}
                </header>
                <main id="main-content" className="content">
                  {/* A phone's bar has no room for this. With one product it is in the menu alone. */}
                  {productNav && phone ? <ProductMenu align="left" onlySeveral /> : null}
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
                {tabbed ? (
                  <FounderTabBar path={path} menuOpen={navOpen} onMore={() => setNavOpen(true)} />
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
          {active ? <WorkFinishedNotices key={active.id} goalId={active.id} /> : null}
          <HeldSendsBar aboveTabs={tabbed || active?.journey === "meet_people"} />
          <PaymentPrompt />
          <CommandPalette open={palette.open} onClose={palette.closePalette} />
        </LaunchProvider>
      </AskProvider>
    </ResearchRunsProvider>
  );
}
