"use client";

import { useState } from "react";

import { APPS } from "@/lib/ledger/connections-data";
import type { AppInfo } from "@/lib/ledger/connections-data";
import { connect, connectionStores, disconnect, saveUses } from "@/lib/ledger/connections-store";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { firstTimes } from "@/lib/ledger/work-reply-times";

import { Switch } from "../daily/Switch";
import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Notice } from "../ui/Notice";

/** Says exactly what an app would let us do, before the person says yes and any time after. */
export function AppPanel({ arg }: LayerProps) {
  const app = APPS.find((entry) => entry.name === arg);
  return app ? <AppPermissions app={app} /> : null;
}

function AppPermissions({ app }: { app: AppInfo }) {
  const { pipeline } = usePipeline();
  const shown = useShownTime();
  const link = useStore(connectionStores.of(pipeline)).links[app.name];
  const [allowed, setAllowed] = useState(() => link?.allowed ?? app.uses.map((use) => use.id));
  const times = link && app.name === "Google Calendar" ? firstTimes(pipeline) : "";
  const missing = app.uses.some((use) => use.needed && !allowed.includes(use.id));
  const same =
    link?.allowed.length === allowed.length && allowed.every((id) => link.allowed.includes(id));

  const flip = (id: string, on: boolean) =>
    setAllowed(on ? [...allowed, id] : allowed.filter((entry) => entry !== id));
  const start = () => {
    const undo = connect(pipeline, app, allowed, Date.now());
    closePanel();
    showToast(
      app.waitsFor ? `Asked. Now we wait for ${app.waitsFor}` : `${app.name} is connected`,
      undo,
    );
  };
  const save = () => {
    const undo = saveUses(pipeline, app, allowed);
    closePanel();
    showToast("Saved", undo);
  };
  const stop = () => {
    const undo = disconnect(pipeline, app);
    closePanel();
    showToast(`${app.name} is disconnected`, undo);
  };

  return (
    <SidePanel
      title={link ? app.name : `Connect ${app.name}`}
      footer={
        link ? (
          <>
            <Button look="primary" icon="check" disabled={same} onClick={save}>
              Save
            </Button>
            <Button look="danger" onClick={stop}>
              Disconnect {app.name}
            </Button>
          </>
        ) : (
          <>
            <Button look="primary" icon="link" disabled={missing} onClick={start}>
              Allow and connect
            </Button>
            <Button look="quiet" onClick={closePanel}>
              Not now
            </Button>
          </>
        )
      }
    >
      <div className="f1 cnh">
        <i className={`cni ${app.tone}`}>
          <Icon name={app.icon} size={19} />
        </i>
        <p>
          {app.does}
          {link ? <small>Last checked {shown(link.checked)}</small> : null}
        </p>
      </div>
      {times ? (
        <>
          <h3>Free times we can offer</h3>
          <p>{times}</p>
        </>
      ) : null}
      <h3>{link ? "It lets us" : "You let us"}</h3>
      <ul className="tgl">
        {app.uses.map((use) => (
          <li key={use.id}>
            <div>
              <b>{use.label}</b>
              <small>{use.needed ? "Needed, or it does nothing" : "You can turn this off"}</small>
            </div>
            <Switch
              on={allowed.includes(use.id)}
              label={use.label}
              onChange={(on) => flip(use.id, on)}
            />
          </li>
        ))}
      </ul>
      <h3>We never see or do</h3>
      <ul className="wnt">
        {app.never.map((line) => (
          <li key={line} className="no">
            <Icon name="x" size={15} />
            <span>{line}</span>
          </li>
        ))}
      </ul>
      {missing ? (
        <Notice tone="am" icon="alert" title={link ? "It stops working" : "One thing is missing"}>
          {link ? `${app.broken}.` : `Turn on the needed one to connect ${app.name}.`}
        </Notice>
      ) : null}
      {!link && app.waitsFor && !missing ? (
        <Notice tone="bl" icon="clock" title="It needs one more yes">
          We ask {app.waitsFor}. You see here when they say yes.
        </Notice>
      ) : null}
    </SidePanel>
  );
}
