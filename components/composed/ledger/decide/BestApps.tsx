"use client";

import { APPS } from "@/lib/ledger/connections-data";
import { connectionStores, stateOf } from "@/lib/ledger/connections-store";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

export function BestApps() {
  const { pipeline, extras } = usePipeline();
  const connections = useStore(connectionStores.of(pipeline));
  return (
    <>
      <h2 className="h2 xh">Best ones for you</h2>
      <div className="x3">
        {extras.connections.map((best) => {
          const app = APPS.find((entry) => entry.name === best.name);
          const on = app ? stateOf(connections, app) === "on" : false;
          const linked = Boolean(connections.links[best.name]);
          return (
            <section key={best.name} className="bxs">
              <i className="ico bl">
                <Icon name={best.icon} size={16} />
              </i>
              <h3 className="x3h">
                {best.name} {on ? "helps you now" : "would help now"}
              </h3>
              <p>{best.why.replace("Connected. ", "")}</p>
              <div className="rw">
                <Button
                  small
                  icon={on ? "check" : undefined}
                  onClick={() => openPanel("app", best.name)}
                >
                  {on
                    ? "See what it does"
                    : linked
                      ? "See where it stands"
                      : `Connect ${best.name}`}
                </Button>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
