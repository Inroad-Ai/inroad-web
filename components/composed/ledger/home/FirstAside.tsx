"use client";

import { useRouter } from "next/navigation";

import { connectionStores, mailApp, stateOf } from "@/lib/ledger/connections-store";
import { INFO } from "@/lib/ledger/data";
import { siteStore } from "@/lib/ledger/own-site";
import { pageHref, setupHref } from "@/lib/ledger/routes";
import { sessionStore } from "@/lib/ledger/session";
import { daysText, hourLabel, settingsStores } from "@/lib/ledger/settings-store";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PageKey, PipelineKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";
import { homeStores, markSeen } from "@/lib/ledger/work-home";

import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

interface Step {
  title: string;
  why: string;
  /** What to say once it is really done. */
  done?: string;
  /** Done somewhere else, so it is ticked without opening it here. */
  ready?: boolean;
  page: PageKey;
}

const SECOND: Record<PipelineKey, Step> = {
  find: { title: "Name one customer on your site", why: "Buyers look for one", page: "site" },
  job: { title: "Add a portfolio link", why: "One good job asks for it", page: "resume" },
  meet: {
    title: "Say what you can help with",
    why: "People answer more when they get something back",
    page: "intro",
  },
  map: { title: "Choose what to watch", why: "We tell you when it changes", page: "mmap" },
};

const ADD_SITE: Step = {
  title: "Add your website",
  why: "Then we can say what you sell in your own words",
  page: "site",
};

export function FirstAside() {
  const { pipeline } = usePipeline();
  const router = useRouter();
  const done = useStore(homeStores.of(pipeline)).seen;
  const connections = useStore(connectionStores.of(pipeline));
  const mail = mailApp(connections);
  const mailOn = stateOf(connections, mail) === "on";
  const { started } = useStore(sessionStore);
  const others = PIPELINE_KEYS.filter((key) => key !== pipeline && !started.includes(key));
  const settings = useStore(settingsStores.of(pipeline));
  const { own } = useFirstDay();
  const site = useStore(siteStore).address;
  const second = pipeline === "find" && own && !site ? ADD_SITE : SECOND[pipeline];
  const steps: Step[] = [
    {
      title: "Connect your email",
      why: "So you can send from here",
      done: mailOn ? `${mail.name} is connected` : undefined,
      ready: mailOn,
      page: "conn",
    },
    second,
    {
      title: "Choose when we look again",
      why: "Every morning, unless you change it",
      done: settings.days.some(Boolean)
        ? `We look ${daysText(settings.days)} at ${hourLabel(settings.lookAt)}`
        : "We do not look on our own",
      page: "set",
    },
  ];
  const open = (step: Step) => {
    markSeen(pipeline, step.title);
    router.push(pageHref(pipeline, step.page));
  };
  return (
    <aside>
      <section className="bxs">
        <h2>Finish when you want</h2>
        <p className="fn">Nothing here blocks you.</p>
        <ul className="td">
          {steps.map((step) => {
            const opened = step.ready || done.includes(step.title);
            return (
              <li key={step.title}>
                <button type="button" onClick={() => open(step)}>
                  <i className={opened ? "cir on" : "cir"}>
                    {opened ? <Icon name="check" size={12} /> : null}
                  </i>
                  <span>
                    <b>{step.title}</b>
                    <small>{opened ? step.done || "You opened this" : step.why}</small>
                  </span>
                  <Icon name="right" size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {others.length ? (
        <section className="bxs">
          <h2>Want something else too?</h2>
          <p className="fn">Add another pipeline. We already know you, so it asks one thing.</p>
          <div className="cks">
            {others.map((key) => (
              <Button
                key={key}
                className="ck"
                icon="plus"
                onClick={() => router.push(`${setupHref("say")}?state=second&pipeline=${key}`)}
              >
                {INFO[key].name}
              </Button>
            ))}
          </div>
        </section>
      ) : null}
    </aside>
  );
}
