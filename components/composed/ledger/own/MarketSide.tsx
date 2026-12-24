"use client";

import { useRouter } from "next/navigation";

import { draftFor } from "@/lib/ledger/drafts";
import { messageHref } from "@/lib/ledger/own-links";
import { QUARTERS } from "@/lib/ledger/own-market";
import type { MarketPart } from "@/lib/ledger/own-market";
import { addDraft } from "@/lib/ledger/own-work";
import { pageHref } from "@/lib/ledger/routes";
import { openPanel } from "@/lib/ledger/ui-store";

import { useWork } from "../shell/use-work";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { TrendChart } from "./TrendChart";

/** One part of the market in detail, with someone to ask. */
export function MarketSide({ part }: { part: MarketPart }) {
  const router = useRouter();
  const { items, messages } = useWork();
  const askSomeone = () => {
    const waiting = messages.find(
      (message) =>
        message.status === "waiting" &&
        part.names.some((name) => name === message.about || message.draft.role.includes(name)),
    );
    const company = part.names[0] ?? part.name;
    const id = waiting?.id ?? `ask-${part.name.toLowerCase().replace(/\s+/g, "-")}`;
    if (!waiting) {
      const written = draftFor("map", { name: company, sub: part.name });
      addDraft("map", {
        id,
        about: company,
        why: `How ${part.name.toLowerCase()} really works`,
        draft: written,
      });
    }
    router.push(messageHref("map", id));
  };
  const beacon = items.find((item) => item.name === "Beacon Heart");
  return (
    <aside>
      <Section title={part.name}>
        <div className="kp2">
          <div>
            <b>{part.companies}</b>
            <small>new this year</small>
          </div>
          <div>
            <b>{part.growth ? `+${part.growth}` : "0"}</b>
            <small>since September</small>
          </div>
        </div>
        <TrendChart
          key={part.name}
          title={`New companies in ${part.name.toLowerCase()}`}
          values={part.trend}
          labels={QUARTERS}
          ends={["Q1", "Now"]}
          unit="companies"
        />
        <p>{part.line}.</p>
        <div className="rw">
          <Button small look="primary" icon="chat" onClick={askSomeone}>
            Ask someone who works there
          </Button>
          <AskMenu id="market" label="Ask" about={part.name} />
        </div>
      </Section>
      <Section title="Biggest change this week">
        <ul className="ny2 pl0">
          <li>
            <div>
              <b>Paying per patient</b>
              <small>9 of 14 companies, up from 6</small>
            </div>
            <Button
              small
              aria-label="See what changed"
              onClick={() => router.push(pageHref("map", "changes"))}
            >
              See
            </Button>
          </li>
          {beacon ? (
            <li>
              <div>
                <b>Beacon Heart is new</b>
                <small>Charges when a nurse steps in</small>
              </div>
              <Button
                small
                aria-label="See Beacon Heart"
                onClick={() => openPanel("item", String(beacon.index))}
              >
                See
              </Button>
            </li>
          ) : null}
        </ul>
      </Section>
    </aside>
  );
}
