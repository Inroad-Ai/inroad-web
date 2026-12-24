"use client";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { INFO } from "@/lib/ledger/data";
import { ROOT } from "@/lib/ledger/routes";
import { sessionStore, signIn } from "@/lib/ledger/session";
import { EXAMPLE_ACCOUNT, linkExpired, patchSetup, setupStore } from "@/lib/ledger/setup-store";
import { PIPELINE_KEYS } from "@/lib/ledger/types";
import type { PipelineKey } from "@/lib/ledger/types";
import { useStore } from "@/lib/ledger/use-store";

import { Button } from "../../ui/Button";
import { Mark } from "../../ui/Mark";
import { ExampleCard } from "../ExampleCard";
import type { SetupPageProps } from "../page-props";
import { SetupFrame } from "../SetupFrame";
import { useEnter } from "../use-enter";
import { useOnline } from "../use-online";
import { stepHref } from "../use-setup-nav";

import { KeptRequest } from "./KeptRequest";
import { LinkSent } from "./LinkSent";
import { SignInForm } from "./SignInForm";

export function StartFree({ pipeline: asked, state }: SetupPageProps) {
  const router = useRouter();
  const enter = useEnter();
  const online = useOnline();
  const setup = useStore(setupStore);
  const session = useStore(sessionStore);
  const [shown, setShown] = useState<PipelineKey>(asked ?? "find");
  const pipeline = asked ?? setup.picked ?? "find";
  const email = setup.linkTo || EXAMPLE_ACCOUNT[pipeline];
  const text = setup.text || (state === "ask" ? INFO[pipeline].example : "");
  const show = (next: string) => router.push(stepHref("start", asked, next));
  const sendNew = () => {
    patchSetup({ linkTo: email, linkAt: Date.now() });
    show("sent");
  };
  const signedIn = state === "phone" || (session.email && !["bad", "google"].includes(state));

  const view = () => {
    if (signedIn)
      return (
        <>
          <h1>You are signed in</h1>
          <p className="ld">
            {state === "phone"
              ? "You opened the link on your phone. Go on here, or go back to your computer. It has moved on by itself."
              : `As ${session.email}. Your work is saved in this browser.`}
          </p>
          <KeptRequest text={text} lead="Your request is kept:" />
          <Button look="primary" wide onClick={() => enter(session.email || email)}>
            Go on here
          </Button>
          {session.email ? (
            <div className="rw">
              <Button
                look="quiet"
                onClick={() => {
                  signIn("");
                  router.replace(stepHref("start", asked));
                }}
              >
                Use another account
              </Button>
            </div>
          ) : null}
        </>
      );
    if (state === "expired")
      return (
        <>
          <h1>This link has expired</h1>
          <p className="ld">
            Links work for 24 hours and only once. We can send a new one to <b>{email}</b>.
          </p>
          <KeptRequest text={text} lead="Your request is kept:" />
          <Button look="primary" wide icon="mail" onClick={sendNew}>
            Send a new link
          </Button>
          <div className="rw">
            <Button look="quiet" onClick={() => show("")}>
              Use another email
            </Button>
          </div>
        </>
      );
    if (state === "sent")
      return (
        <LinkSent
          email={email}
          sentAt={setup.linkAt}
          text={text}
          onOpen={() => (linkExpired(setup, Date.now()) ? show("expired") : enter(email))}
          onOther={() => show("")}
        />
      );
    return (
      <SignInForm
        pipeline={pipeline}
        text={text}
        state={state}
        offline={!online || state === "offline"}
        onSignedIn={enter}
        onLinkSent={() => show("sent")}
        onChangeText={() => router.push(`${ROOT}?pipeline=${pipeline}`)}
      />
    );
  };

  return (
    <SetupFrame pipeline={pipeline}>
      <main className="stt">
        <section className="sl">
          <Link className="lgx" href={`${ROOT}?pipeline=${pipeline}`}>
            <Mark />
            <b>InRoad</b>
          </Link>
          <div className="fm">{view()}</div>
          <p className="fn">Nothing is sent to anyone until you say yes.</p>
        </section>
        <section className="sr0" aria-label="Examples">
          <div className="tabs" role="group" aria-label="Pick an example">
            {PIPELINE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === shown}
                onClick={() => setShown(key)}
              >
                {INFO[key].name}
              </button>
            ))}
          </div>
          <ExampleCard pipeline={shown} />
        </section>
      </main>
    </SetupFrame>
  );
}
