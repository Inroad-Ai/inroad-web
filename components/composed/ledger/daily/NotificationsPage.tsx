"use client";

import { useState } from "react";

import { showToast } from "@/lib/ledger/ui-store";
import { changeWork, freshNotifications } from "@/lib/ledger/work";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { NextNotices } from "./NextNotices";
import { NoteChoices } from "./NoteChoices";
import { NoteRow } from "./NoteRow";

export function NotificationsPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const { view, retry } = usePageState(state);
  const [onlyFresh, setOnlyFresh] = useState(false);
  const [choosing, setChoosing] = useState(false);

  const fresh = freshNotifications(work).length;
  const notes = onlyFresh ? freshNotifications(work) : work.notifications;
  const nothing = view === "empty" || work.notifications.length === 0;
  const face =
    view === "ready" || view === "empty" ? (nothing && !choosing ? "empty" : "ready") : view;

  const readAll = () =>
    showToast(
      "All read",
      changeWork(pipeline, (current) => ({
        ...current,
        notifications: current.notifications.map((note) => ({ ...note, fresh: false })),
      })),
    );

  return (
    <Page
      title="Notifications"
      icon="bell"
      actions={
        <>
          {face === "ready" && !nothing ? (
            <span className="vws" role="tablist" aria-label="Which ones to show">
              {["All", "Not read"].map((name, index) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={onlyFresh === (index === 1)}
                  onClick={() => setOnlyFresh(index === 1)}
                >
                  {name}
                  {index === 1 && fresh ? <em>{fresh}</em> : null}
                </button>
              ))}
            </span>
          ) : null}
          <Button icon="check" onClick={readAll} disabled={fresh === 0 || nothing}>
            Mark all as read
          </Button>
        </>
      }
    >
      {face === "load" ? <PageLoading shape="notes" /> : null}
      {face === "fail" ? <PageFailed page="notes" onRetry={retry} /> : null}
      {face === "empty" ? <PageEmpty page="notes" onStart={() => setChoosing(true)} /> : null}
      {face === "ready" ? (
        <div className="hg2">
          <div>
            {nothing ? (
              <Section title="Nothing new">
                <p>We tell you here when something on the right happens.</p>
              </Section>
            ) : null}
            {!nothing && notes.length === 0 ? (
              <Section title="You read everything">
                <p>New ones show up here by themselves.</p>
              </Section>
            ) : null}
            {!nothing && notes.length > 0 ? (
              <section className="bxs ntl" aria-label="Your notifications">
                {notes.map((note, index) => (
                  <NoteRow key={note.id} note={note} first={index === 0} />
                ))}
              </section>
            ) : null}
            {nothing ? null : <NextNotices />}
          </div>
          <NoteChoices />
        </div>
      ) : null}
    </Page>
  );
}
