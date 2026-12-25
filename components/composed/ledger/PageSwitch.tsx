"use client";

import type { ComponentType } from "react";

import dynamic from "next/dynamic";

import type { PageKey } from "@/lib/ledger/types";

import type { LedgerPageProps } from "./states/page-props";
import { useNothingYet } from "./states/use-nothing-yet";

const PAGES: Record<PageKey, ComponentType<LedgerPageProps>> = {
  home: dynamic(() => import("./home/HomePage").then((m) => m.HomePage)),
  list: dynamic(() => import("./list/ListPage").then((m) => m.ListPage)),
  cmp: dynamic(() => import("./list/ComparePage").then((m) => m.ComparePage)),
  write: dynamic(() => import("./messages/WritePage").then((m) => m.WritePage)),
  reply: dynamic(() => import("./messages/ReplyPage").then((m) => m.ReplyPage)),
  board: dynamic(() => import("./board/BoardPage").then((m) => m.BoardPage)),
  prep: dynamic(() => import("./board/PrepPage").then((m) => m.PrepPage)),
  done: dynamic(() => import("./board/DonePage").then((m) => m.DonePage)),
  site: dynamic(() => import("./own/SitePage").then((m) => m.SitePage)),
  resume: dynamic(() => import("./own/ResumePage").then((m) => m.ResumePage)),
  asks: dynamic(() => import("./own/SkillsPage").then((m) => m.SkillsPage)),
  links: dynamic(() => import("./own/LinksPage").then((m) => m.LinksPage)),
  intro: dynamic(() => import("./own/IntroPage").then((m) => m.IntroPage)),
  mmap: dynamic(() => import("./own/MarketMapPage").then((m) => m.MarketMapPage)),
  changes: dynamic(() => import("./own/ChangesPage").then((m) => m.ChangesPage)),
  brief: dynamic(() => import("./own/BriefPage").then((m) => m.BriefPage)),
  ask: dynamic(() => import("./ask/AskPage").then((m) => m.AskPage)),
  tasks: dynamic(() => import("./daily/TasksPage").then((m) => m.TasksPage)),
  notes: dynamic(() => import("./daily/NotificationsPage").then((m) => m.NotificationsPage)),
  live: dynamic(() => import("./daily/LivePage").then((m) => m.LivePage)),
  history: dynamic(() => import("./daily/HistoryPage").then((m) => m.HistoryPage)),
  reports: dynamic(() => import("./daily/ReportsPage").then((m) => m.ReportsPage)),
  rules: dynamic(() => import("./decide/RulesPage").then((m) => m.RulesPage)),
  words: dynamic(() => import("./decide/WordsPage").then((m) => m.WordsPage)),
  knows: dynamic(() => import("./decide/KnowsPage").then((m) => m.KnowsPage)),
  conn: dynamic(() => import("./decide/ConnectionsPage").then((m) => m.ConnectionsPage)),
  set: dynamic(() => import("./decide/SettingsPage").then((m) => m.SettingsPage)),
};

export function PageSwitch({ page, state }: { page: PageKey; state: string }) {
  const Current = PAGES[page];
  const nothing = useNothingYet(page);
  return <Current state={state || (nothing ? "empty" : "")} />;
}
