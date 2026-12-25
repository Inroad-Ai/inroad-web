"use client";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { useStore } from "@/lib/ledger/use-store";
import { bringBack, homeStores, markSeen } from "@/lib/ledger/work-home";
import { nextStep } from "@/lib/ledger/work-next";
import type { NextStep } from "@/lib/ledger/work-next";

import { usePipeline } from "../shell/PipelineContext";
import { useShownTime } from "../shell/use-shown-time";
import { useWork } from "../shell/use-work";
import { AreaChart } from "../ui/AreaChart";
import { AskMenu } from "../ui/AskMenu";
import { Bone } from "../ui/Bone";
import { Button } from "../ui/Button";
import { Face } from "../ui/Face";
import { WrongFactNote } from "../messages/WrongFactNote";
import { Icon } from "../ui/Icon";

import { LaterMenu } from "./LaterMenu";
import { useOpenMessage } from "./use-open-message";

/** The one thing to do now. It moves on by itself once that thing is answered or put off. */
export function Hero({ loading = false }: { loading?: boolean }) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const notes = useStore(homeStores.of(pipeline));
  const step = nextStep(pipeline, work, notes);
  return (
    <>
      {step ? <HeroStep key={step.id} step={step} loading={loading} /> : <HeroDone />}
      {notes.later.length ? (
        <ul className="ltr">
          {notes.later.map((entry) => (
            <li key={entry.id}>
              <Icon name="clock" size={15} />
              <span>
                {entry.name}. Comes back {entry.when}
              </span>
              <button type="button" className="lk" onClick={() => bringBack(pipeline, entry.id)}>
                Bring it back now
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function HeroStep({ step, loading }: { step: NextStep; loading: boolean }) {
  const { pipeline } = usePipeline();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const shown = useShownTime();
  const go = () => {
    const { target } = step;
    if (target.kind === "message") return openMessage(target.id);
    if (target.page === "changes") markSeen(pipeline, step.id);
    router.push(pageHref(pipeline, target.page));
  };
  return (
    <section className={step.chart ? "hero hch" : "hero"} aria-label="Do this next">
      <div className="hrl">
        <p className="tagl">
          <Icon name={step.chart ? "bars" : "chat"} size={15} />
          {shown(step.tag)}
        </p>
        <h2>{step.title}</h2>
        {step.chart ? (
          <p className="hq0">{step.who}</p>
        ) : (
          <>
            {step.quote ? (
              <blockquote>
                “{step.quote}”{step.from ? <small className="hqs">{step.from}</small> : null}
              </blockquote>
            ) : null}
            <p className="hw">
              <Face name={step.person} size={24} />
              <span>
                <b>{step.person}</b>, {step.who}
              </span>
            </p>
          </>
        )}
        <div className="rw">
          {loading ? (
            <Bone width={150} height={36} />
          ) : (
            <Button look="primary" icon={step.chart ? "bars" : "edit"} onClick={go}>
              {step.button}
            </Button>
          )}
          <AskMenu id="hero" label="Ask" about={step.title} />
          <LaterMenu step={step} />
        </div>
      </div>
      <div className="hrr">
        {step.chart ? (
          <>
            <AreaChart values={step.chart} width={300} height={150} />
            <p className="fn">Companies that charge for each patient</p>
          </>
        ) : (
          <>
            <small>{step.note}</small>
            <div className="mini">
              {step.preview.map((line) => (
                <p key={line.text}>
                  {line.text} {line.proofId ? <i className="tg">{line.proofId}</i> : null}
                  <WrongFactNote text={line.text} />
                </p>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function HeroDone() {
  const { pipeline, data } = usePipeline();
  const router = useRouter();
  return (
    <section className="hero hdn" aria-label="Do this next">
      <div className="hrl">
        <p className="tagl">
          <Icon name="check" size={15} />
          Done for now
        </p>
        <h2>Nothing needs you right now</h2>
        <p className="hq0">We write to you when somebody answers.</p>
        <div className="rw">
          <Button
            look="primary"
            icon="search"
            onClick={() => router.push(pageHref(pipeline, "list"))}
          >
            Open {data.pageNames.list.toLowerCase()}
          </Button>
          <Button look="quiet" onClick={() => router.push(pageHref(pipeline, "board"))}>
            See where everything is
          </Button>
        </div>
      </div>
    </section>
  );
}
