"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { useNotifications } from "@/hooks/useNotifications";
import { useSettings } from "@/hooks/useSettings";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { useNeedsYou } from "@/lib/data/needs-you";

import { DashboardPanel } from "../DashboardPanel";
import { Tabs } from "@/components/ui/Tabs";
import { NotificationItem } from "./NotificationItem";

const SKELETON_ROWS = 3;

export function NotificationsPanel() {
  const { items, hasMore, loading, loadingMore, error, loadMore, act } = useNotifications();
  const { settings } = useSettings();
  const needs = useNeedsYou();
  const alertsOff = settings !== null && !settings.opportunity_alerts_enabled;
  const [tab, setTab] = useState<"unread" | "all">("unread");
  const unread = items.filter((notification) => notification.unread);
  const shown = tab === "unread" ? unread : items;

  return (
    <div className="min-w-0 space-y-6">
      {alertsOff ? (
        <Notice tone="neutral" size="xs">
          Opportunity alerts are off, so nothing new will arrive. Turn them on in{" "}
          <TextLink href="/settings#alerts">Settings</TextLink>.
        </Notice>
      ) : null}

      <Tabs
        items={[
          { id: "unread", label: "Needs you", count: needs.total },
          { id: "all", label: "All", count: items.length + needs.drafts },
        ]}
        activeId={tab}
        onChange={(id) => setTab(id as "unread" | "all")}
      />

      <NeedsYou />

      <DashboardPanel
        title="Opportunities"
        description="Public posts matched to your profile, newest first, each with why it was picked. "
      >
        {loading ? (
          <div className="space-y-4" role="status" aria-label="Loading notifications">
            {Array.from({ length: SKELETON_ROWS }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-nest" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          error ? null : (
            <EmptyState className="grid justify-items-center gap-3 py-8 text-center">
              <span>
                {alertsOff
                  ? "Turn on opportunity alerts and matches will show up here."
                  : tab === "unread" && items.length > 0
                    ? "You are all caught up."
                    : "Nothing yet. New matches show up here, usually within half an hour of a post."}
              </span>
              {alertsOff ? (
                <Button href="/settings#alerts" size="sm" variant="quiet">
                  Turn on alerts
                </Button>
              ) : tab === "unread" && items.length > 0 ? (
                <Button size="sm" variant="quiet" onClick={() => setTab("all")}>
                  See all
                </Button>
              ) : (
                <Button href="/profile" size="sm" variant="quiet">
                  Check your profile
                </Button>
              )}
            </EmptyState>
          )
        ) : (
          <ul>
            {shown.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onResearch={() => {
                  void act(notification, "researched");
                }}
                onOpen={() => void act(notification, "opened")}
                onDismiss={() => void act(notification, "dismissed")}
              />
            ))}
          </ul>
        )}

        {hasMore ? (
          <div className="mt-5 border-t border-line pt-5">
            <Button variant="quiet" size="sm" loading={loadingMore} onClick={() => void loadMore()}>
              Show older
            </Button>
          </div>
        ) : null}

        {error ? (
          <Notice size="xs" className="mt-4">
            {error}
          </Notice>
        ) : null}
      </DashboardPanel>
    </div>
  );
}
