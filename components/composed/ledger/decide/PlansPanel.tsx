"use client";

import { PLANS } from "@/lib/ledger/settings-choices";
import type { Plan } from "@/lib/ledger/settings-choices";
import { closePanel } from "@/lib/ledger/ui-store";

import { SidePanel } from "../overlays/SidePanel";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";

import { useSettings } from "./use-settings";

export function PlansPanel() {
  const { settings, save } = useSettings();
  const pick = (plan: Plan) => {
    closePanel();
    save({ plan: plan.name }, `You are on ${plan.name} from today`);
  };
  return (
    <SidePanel
      title="Compare plans"
      footer={
        <Button look="quiet" onClick={closePanel}>
          Close
        </Button>
      }
    >
      <div className="plg">
        {PLANS.map((plan) => {
          const on = plan.name === settings.plan;
          return (
            <section key={plan.name} className={`bxs ${on ? "on" : ""}`}>
              <div className="sh1">
                <h3>{plan.name}</h3>
                <span className="gx" />
                {on ? <Chip tone="bl">Your plan</Chip> : null}
              </div>
              <p>
                <b>{plan.price}</b>
              </p>
              <ul className="wnt">
                <li>{plan.read} pages read a month</li>
                <li>{plan.write} messages written a month</li>
                <li>{plan.people}</li>
              </ul>
              {on ? null : (
                <Button small onClick={() => pick(plan)}>
                  Move to {plan.name}
                </Button>
              )}
            </section>
          );
        })}
      </div>
      <p className="fn">This is a preview, so no money is taken.</p>
    </SidePanel>
  );
}
