"use client";

import { useRouter } from "next/navigation";

import { INFO } from "@/lib/ledger/data";
import { pageHref, setupHref } from "@/lib/ledger/routes";
import { setupStore } from "@/lib/ledger/setup-store";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PageKey, PipelineKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";
import { homeStores, markSeen } from "@/lib/ledger/work-home";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

interface Step {
  title: string;
  why: string;
  /** What to say once it is really done. */
  done?: string;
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

export function FirstAside() {
  const { pipeline } = usePipeline();
  const router = useRouter();
  const done = useStore(homeStores.of(pipeline)).seen;
  const mail = useStore(setupStore).mail;
  const steps: Step[] = [
    {
      title: "Connect your email",
      why: "So you can send from here",
      done: mail && `${mail} is connected`,
      page: "conn",
    },
    SECOND[pipeline],
    { title: "Choose when we look again", why: "Every morning, unless you change it", page: "set" },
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
            const opened = done.includes(step.title);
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
      <section className="bxs">
        <h2>Want something else too?</h2>
        <p className="fn">Add another pipeline. We already know you, so it asks one thing.</p>
        <div className="cks">
          {PIPELINE_KEYS.filter((key) => key !== pipeline).map((key) => (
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
    </aside>
  );
}
