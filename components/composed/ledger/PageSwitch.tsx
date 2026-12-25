"use client";

import type { ComponentType } from "react";

import dynamic from "next/dynamic";

import type { PageKey } from "@/lib/ledger/types";

import { useSaved } from "./shell/use-saved";
import { PageWaiting } from "./states/PageWaiting";
import type { LedgerPageProps } from "./states/page-props";
import { useNothingYet } from "./states/use-nothing-yet";

const PAGES: Record<PageKey, ComponentType<LedgerPageProps>> = {
  home: dynamic(() => import("./home/HomePage").then((m) => m.HomePage), { loading: PageWaiting }),
  list: dynamic(() => import("./list/ListPage").then((m) => m.ListPage), { loading: PageWaiting }),
  cmp: dynamic(() => import("./list/ComparePage").then((m) => m.ComparePage), {
    loading: PageWaiting,
  }),
  write: dynamic(() => import("./messages/WritePage").then((m) => m.WritePage), {
    loading: PageWaiting,
  }),
  reply: dynamic(() => import("./messages/ReplyPage").then((m) => m.ReplyPage), {
    loading: PageWaiting,
  }),
  board: dynamic(() => import("./board/BoardPage").then((m) => m.BoardPage), {
    loading: PageWaiting,
  }),
  prep: dynamic(() => import("./board/PrepPage").then((m) => m.PrepPage), { loading: PageWaiting }),
  done: dynamic(() => import("./board/DonePage").then((m) => m.DonePage), { loading: PageWaiting }),
  site: dynamic(() => import("./own/SitePage").then((m) => m.SitePage), { loading: PageWaiting }),
  resume: dynamic(() => import("./own/ResumePage").then((m) => m.ResumePage), {
    loading: PageWaiting,
  }),
  asks: dynamic(() => import("./own/SkillsPage").then((m) => m.SkillsPage), {
    loading: PageWaiting,
  }),
  links: dynamic(() => import("./own/LinksPage").then((m) => m.LinksPage), {
    loading: PageWaiting,
  }),
  intro: dynamic(() => import("./own/IntroPage").then((m) => m.IntroPage), {
    loading: PageWaiting,
  }),
  mmap: dynamic(() => import("./own/MarketMapPage").then((m) => m.MarketMapPage), {
    loading: PageWaiting,
  }),
  changes: dynamic(() => import("./own/ChangesPage").then((m) => m.ChangesPage), {
    loading: PageWaiting,
  }),
  brief: dynamic(() => import("./own/BriefPage").then((m) => m.BriefPage), {
    loading: PageWaiting,
  }),
  ask: dynamic(() => import("./ask/AskPage").then((m) => m.AskPage), { loading: PageWaiting }),
  tasks: dynamic(() => import("./daily/TasksPage").then((m) => m.TasksPage), {
    loading: PageWaiting,
  }),
  notes: dynamic(() => import("./daily/NotificationsPage").then((m) => m.NotificationsPage), {
    loading: PageWaiting,
  }),
  live: dynamic(() => import("./daily/LivePage").then((m) => m.LivePage), { loading: PageWaiting }),
  history: dynamic(() => import("./daily/HistoryPage").then((m) => m.HistoryPage), {
    loading: PageWaiting,
  }),
  reports: dynamic(() => import("./daily/ReportsPage").then((m) => m.ReportsPage), {
    loading: PageWaiting,
  }),
  rules: dynamic(() => import("./decide/RulesPage").then((m) => m.RulesPage), {
    loading: PageWaiting,
  }),
  words: dynamic(() => import("./decide/WordsPage").then((m) => m.WordsPage), {
    loading: PageWaiting,
  }),
  knows: dynamic(() => import("./decide/KnowsPage").then((m) => m.KnowsPage), {
    loading: PageWaiting,
  }),
  conn: dynamic(() => import("./decide/ConnectionsPage").then((m) => m.ConnectionsPage), {
    loading: PageWaiting,
  }),
  set: dynamic(() => import("./decide/SettingsPage").then((m) => m.SettingsPage), {
    loading: PageWaiting,
  }),
};

export function PageSwitch({ page, state }: { page: PageKey; state: string }) {
  const Current = PAGES[page];
  const nothing = useNothingYet(page);
  const saved = useSaved();
  if (!saved) return <PageWaiting />;
  return <Current state={state || (nothing ? "empty" : "")} />;
}
