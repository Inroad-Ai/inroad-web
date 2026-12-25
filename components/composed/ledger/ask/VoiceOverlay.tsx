"use client";

import { useRef } from "react";
import type { KeyboardEvent } from "react";

import { usePathname, useRouter } from "next/navigation";

import { spaceHeld } from "@/lib/ledger/actions-tour";
import { ABOUT_YOU } from "@/lib/ledger/own-intro";
import { pageHref } from "@/lib/ledger/routes";
import { closeEverything, closeOverlay } from "@/lib/ledger/ui-store";

import { useFocusTrap } from "../overlays/use-focus-trap";
import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { ItemMark } from "../ui/ItemMark";
import { Mark } from "../ui/Mark";

import { useTypedWords } from "./use-typed-words";
import { useVoice } from "./use-voice";
import { VoiceFooter } from "./VoiceFooter";
import { VoiceTyping } from "./VoiceTyping";

export function VoiceOverlay() {
  const { pipeline, info, data } = usePipeline();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const voice = useVoice();
  const { answer, state, speaking, words } = voice;
  useFocusTrap(box, closeOverlay);

  const listening = state === "listening" && !answer;
  const noMicrophone = state === "off" && !answer;
  const aboutYou = usePathname().endsWith("/intro");
  const example = aboutYou ? ABOUT_YOU : (data.spoken[0] ?? "");
  const shown = useTypedWords(example, noMicrophone);

  const status = answer
    ? speaking
      ? "InRoad is talking"
      : "InRoad says"
    : listening
      ? "Listening"
      : noMicrophone
        ? "We hear no microphone here"
        : "Not listening";
  const line = answer
    ? answer.text
    : listening
      ? words
        ? "Go on, I am writing it down."
        : aboutYou
          ? "Say your name and what you do. Ten seconds is enough."
          : "Say what you want to know or do."
      : noMicrophone
        ? "This is an example. Use it, or type your own words."
        : words
          ? "Press the ball to go on, or say that is all."
          : "I heard nothing. Press the ball and talk.";

  const talk = answer ? voice.listen : voice.resume;
  const onBall = () => (listening ? voice.stop() : talk());
  // Space on the ball works like holding it anywhere else: talk while it is down.
  const onBallKey = (event: KeyboardEvent) => {
    if (event.code !== "Space") return;
    event.preventDefault();
    if (event.type === "keyup") spaceHeld.set(false);
    else if (!event.repeat && !spaceHeld.get()) {
      spaceHeld.set(true);
      if (!listening) talk();
    }
  };
  const openChatPage = () => {
    closeEverything();
    router.push(pageHref(pipeline, "ask"));
  };
  const card = answer?.card;
  const known = card && data.items.some((item) => item.name === card.name);
  return (
    <div className="vcx" role="dialog" aria-modal="true" aria-label="Talk to InRoad" ref={box}>
      <header>
        <Mark size={28} />
        <span className="mu">
          {answer ? `InRoad sees your ${info.unit}` : "InRoad sees this page"}
        </span>
        <span className="sp" />
        <IconButton icon="x" label="Close" onClick={closeOverlay} />
      </header>
      <div className={card ? "vcm has" : "vcm"}>
        <p className={noMicrophone ? "vme try" : "vme"} aria-live="off">
          {answer?.words ?? (noMicrophone ? shown : words)}
        </p>
        <button
          type="button"
          className={listening || speaking ? "orb lis" : "orb"}
          aria-label={listening ? "Stop listening" : "Talk"}
          data-autofocus
          onClick={onBall}
          onKeyDown={onBallKey}
          onKeyUp={onBallKey}
        >
          <i />
          <i />
          <i />
        </button>
        <p className="vst" aria-live="polite">
          {status}
        </p>
        <p className={answer ? "van" : "van mu"} aria-live="polite">
          {line}
        </p>
        {card ? (
          <button
            type="button"
            className="vcd"
            onClick={() => (card.action ? voice.run(card.action) : openChatPage())}
          >
            {known ? (
              <ItemMark name={card.name} size={36} />
            ) : (
              <i className="ico bl">
                <Icon name={card.icon ?? "task"} size={17} />
              </i>
            )}
            <span>
              <b>{card.name}</b>
              <small>{card.why}</small>
            </span>
            <Icon name="right" size={16} />
          </button>
        ) : null}
        {noMicrophone ? <VoiceTyping onSay={voice.hear} /> : null}
      </div>
      <VoiceFooter voice={voice} example={example} onChat={openChatPage} />
      <p className="fn">We keep the words, not the sound. Nothing is sent by voice alone.</p>
    </div>
  );
}
