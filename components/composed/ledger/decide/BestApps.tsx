"use client";

import { APPS } from "@/lib/ledger/connections-data";
import { nobodyFound } from "@/lib/ledger/draft-plain";
import { itemsWord } from "@/lib/ledger/list-facts";
import { connectionStores, stateOf } from "@/lib/ledger/connections-store";
import type { Item, PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Lines with a number count the list as it is now, so they match the menu. */
function whyNow(pipeline: PipelineKey, name: string, why: string, items: Item[]): string {
  if (/^Your \d+ /.test(why)) {
    return why.replace(
      /^Your \d+ \w+/,
      `Your ${items.length} ${itemsWord(pipeline, items.length)}`,
    );
  }
  if (pipeline === "find" && name === "LinkedIn") {
    const count = items.filter(nobodyFound).length;
    if (!count) return "Open the page of anyone on your list with one press";
    return `${count} ${count === 1 ? "company has" : "companies have"} no email. You could write there`;
  }
  return why.replace("Connected. ", "");
}

export function BestApps() {
  const { pipeline, extras } = usePipeline();
  const { items } = useWork();
  const shown = useShownTime();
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
              <p>{shown(whyNow(pipeline, best.name, best.why, items))}</p>
              <div className="rw">
                <Button
                  small
                  icon={on ? "check" : undefined}
                  onClick={() => openPanel("app", best.name)}
                >
                  {on
                    ? pipeline === "meet" && best.name === "Google Calendar"
                      ? "See my free times"
                      : "See what it does"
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
