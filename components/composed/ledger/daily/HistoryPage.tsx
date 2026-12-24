"use client";

import { useState } from "react";

import { WHO, filterHistory, groupHistory } from "@/lib/ledger/history-list";
import type { Kind, Who } from "@/lib/ledger/history-list";
import { historyMarks } from "@/lib/ledger/history-undo";
import { useStore } from "@/lib/ledger/use-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { HistoryAside } from "./HistoryAside";
import { HistoryFilters } from "./HistoryFilters";
import { HistoryRow } from "./HistoryRow";

export function HistoryPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const { history } = useWork();
  const { undone } = useStore(historyMarks.of(pipeline));
  const { view, retry } = usePageState(state);
  const [who, setWho] = useState<Who>("All");
  const [kind, setKind] = useState<Kind>("Everything");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState("");

  const face = view === "ready" && history.length === 0 ? "empty" : view;
  const shown = filterHistory(history, who, kind, search);
  const entry = shown.find((one) => one.id === picked) ?? shown[0];
  const showAll = () => {
    setWho("All");
    setKind("Everything");
    setSearch("");
  };

  return (
    <Page
      title="History"
      icon="clock"
      tip="Everything we did and everything you decided"
      actions={
        face === "ready" ? (
          <span className="vws" role="group" aria-label="Who did it">
            {WHO.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={who === name}
                onClick={() => setWho(name)}
              >
                {name}
              </button>
            ))}
          </span>
        ) : null
      }
    >
      {face === "load" ? <PageLoading shape="history" /> : null}
      {face === "fail" ? <PageFailed page="history" onRetry={retry} /> : null}
      {face === "empty" ? <PageEmpty page="history" /> : null}
      {face === "ready" ? (
        <div className="hg2 w4">
          <div>
            <HistoryFilters
              who={who}
              kind={kind}
              search={search}
              onWho={setWho}
              onKind={setKind}
              onSearch={setSearch}
            />
            {groupHistory(shown).map((group) => (
              <div key={group.day}>
                <h2 className="h2">{group.day}</h2>
                <section className="bxs hsl" aria-label={group.day}>
                  {group.entries.map((one) => (
                    <HistoryRow
                      key={one.id}
                      entry={one}
                      picked={one.id === entry?.id}
                      undone={undone.includes(one.id)}
                      onPick={() => setPicked(one.id)}
                    />
                  ))}
                </section>
              </div>
            ))}
            {shown.length === 0 ? (
              <Section title="Nothing like that in the history">
                <p>Try other words, or look at everything again.</p>
                <div className="rw">
                  <Button onClick={showAll}>Show everything</Button>
                </div>
              </Section>
            ) : null}
          </div>
          <HistoryAside entry={entry} entries={shown} undone={undone} />
        </div>
      ) : null}
    </Page>
  );
}
