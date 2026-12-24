"use client";

import type { AppInfo } from "@/lib/ledger/connections-data";
import { answered, connectionStores, disconnect, stateOf } from "@/lib/ledger/connections-store";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";

import { SLACK_WAIT } from "./use-waiting-apps";

/** One app and what the person can do with it now: connect it, wait for it, fix it or change it. */
export function AppRow({ app }: { app: AppInfo }) {
  const { pipeline } = usePipeline();
  const connections = useStore(connectionStores.of(pipeline));
  const state = stateOf(connections, app);
  const since = connections.links[app.name]?.waitingSince ?? 0;
  const check = () => {
    if (Date.now() - since < SLACK_WAIT) {
      showToast(`Still waiting for ${app.waitsFor ?? app.name}`);
      return;
    }
    answered(pipeline, app);
  };
  const about = {
    off: app.does,
    on: app.does,
    waiting: `Waits for ${app.waitsFor ?? app.name} to say yes`,
    broken: app.broken,
  }[state];
  return (
    <div className="cnc">
      <i className={`cni ${app.tone}`}>
        <Icon name={app.icon} size={19} />
      </i>
      <div>
        <b>{app.name}</b>
        <small>{about}</small>
      </div>
      <span className="f1">
        {state === "off" ? (
          <Button
            small
            aria-label={`Connect ${app.name}`}
            onClick={() => openPanel("app", app.name)}
          >
            Connect
          </Button>
        ) : null}
        {state === "waiting" ? (
          <>
            <Chip tone="am">Waiting</Chip>
            <Button small icon="ref" onClick={check}>
              Check again
            </Button>
            <IconButton
              icon="x"
              label={`Stop waiting for ${app.name}`}
              onClick={() => showToast(`${app.name} is not connected`, disconnect(pipeline, app))}
            />
          </>
        ) : null}
        {state === "broken" ? (
          <>
            <Chip tone="rd">Not working</Chip>
            <Button small look="primary" onClick={() => openPanel("app", app.name)}>
              Fix it
            </Button>
          </>
        ) : null}
        {state === "on" ? (
          <>
            <Chip>Connected</Chip>
            <IconButton
              icon="gear"
              label={`Settings for ${app.name}`}
              tip="Change or disconnect"
              onClick={() => openPanel("app", app.name)}
            />
          </>
        ) : null}
      </span>
    </div>
  );
}
