"use client";

import { connectionStores, shownApps, stateOf } from "@/lib/ledger/connections-store";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { AppRow } from "./AppRow";
import { AssistantCard } from "./AssistantCard";
import { BestApps } from "./BestApps";
import { MailRights } from "./MailRights";
import { useWaitingApps } from "./use-waiting-apps";

export function ConnectionsPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const connections = useStore(connectionStores.of(pipeline));
  const { view, retry, leave } = usePageState(state);
  useWaitingApps(pipeline);
  const apps = shownApps(connections);
  const linked = apps.filter((app) => stateOf(connections, app) !== "off");
  const rest = apps.filter((app) => stateOf(connections, app) === "off");
  return (
    <Page
      title="Connections"
      icon="link"
      tip="Each one says what it does and what it can see"
      actions={
        <Button icon="plus" onClick={() => openPanel("wish")}>
          Ask for another one
        </Button>
      }
    >
      {view === "load" ? <PageLoading shape="conn" /> : null}
      {view === "fail" ? <PageFailed page="conn" onRetry={retry} /> : null}
      {view === "empty" ? <PageEmpty page="conn" onStart={leave} /> : null}
      {view === "ready" ? (
        <div className="hg2">
          <div>
            <h2 className="h2">Connected</h2>
            <div className="cng">
              {linked.map((app) => (
                <AppRow key={app.name} app={app} />
              ))}
              {linked.length ? null : (
                <p className="mu">
                  Nothing is connected. Start with your email, so your answers land here.
                </p>
              )}
            </div>
            {rest.length ? (
              <>
                <h2 className="h2">Add when you need it</h2>
                <div className="cng">
                  {rest.map((app) => (
                    <AppRow key={app.name} app={app} />
                  ))}
                </div>
              </>
            ) : null}
            <BestApps />
          </div>
          <aside>
            <AssistantCard />
            <MailRights />
          </aside>
        </div>
      ) : null}
    </Page>
  );
}
