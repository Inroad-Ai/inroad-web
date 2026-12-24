"use client";

import { useRef } from "react";

import { changesStore, PEOPLE_SOURCES, pickPeople } from "@/lib/ledger/own-changes";
import { PER_PATIENT, PER_PATIENT_MONTHS } from "@/lib/ledger/own-market";
import { openPanel, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { changeWork } from "@/lib/ledger/work";

import { useWork } from "../shell/use-work";
import { Chip } from "../ui/Chip";
import { ItemMark } from "../ui/ItemMark";
import { Popover } from "../ui/Popover";
import { Section } from "../ui/Section";

import { TrendChart } from "./TrendChart";

const POPOVER = "watch";

/** Two sources that disagree, the trend behind the prices, and who we keep an eye on. */
export function ChangesSide({ people }: { people: string }) {
  const { items } = useWork();
  const anchor = useRef<HTMLButtonElement>(null);
  const watched = items.filter((item) => item.watching);
  const pick = (value: string) =>
    showToast(`We use ${value} and keep the other as a note`, pickPeople(value));
  const watch = (id: string) =>
    changeWork("map", (work) => ({
      ...work,
      items: work.items.map((item) =>
        item.id === id ? { ...item, watching: !item.watching } : item,
      ),
    }));
  const used = PEOPLE_SOURCES.find((entry) => entry.value === people);
  const note = PEOPLE_SOURCES.find((entry) => entry.value !== people);
  return (
    <aside>
      <Section
        title={used ? "You picked a number" : "Two sources disagree"}
        side={
          used ? (
            <button
              type="button"
              className="lk"
              onClick={() => changesStore.set((current) => ({ ...current, people: "" }))}
            >
              Change
            </button>
          ) : (
            <Chip tone="am">Pick one</Chip>
          )
        }
      >
        <p>How many people work at Stillwater Mind?</p>
        {used ? (
          <p className="fn">
            {used.value}, from {used.source.charAt(0).toLowerCase() + used.source.slice(1)}. The
            other one, {note?.value}, is kept as a note.
          </p>
        ) : (
          <>
            <div className="pk2">
              {PEOPLE_SOURCES.map((entry) => (
                <button key={entry.value} type="button" onClick={() => pick(entry.value)}>
                  <b>{entry.value}</b>
                  <small>{entry.source}</small>
                </button>
              ))}
            </div>
            <p className="fn">We would take the newer one.</p>
          </>
        )}
      </Section>
      <Section title="Paying per patient">
        <TrendChart
          title="Companies that charge for each patient"
          values={PER_PATIENT}
          labels={PER_PATIENT_MONTHS}
          ends={["Aug", "Jan"]}
          unit="companies"
          height={120}
        />
        <p className="fn">Companies that charge this way, of 14</p>
      </Section>
      <Section
        title="You watch"
        side={
          <button
            type="button"
            className="lk"
            ref={anchor}
            aria-haspopup="dialog"
            onClick={() => togglePopover(POPOVER)}
          >
            Choose
          </button>
        }
      >
        {watched.length ? (
          <div className="cks">
            {watched.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ck"
                onClick={() => openPanel("item", String(item.index))}
              >
                <ItemMark name={item.name} size={18} />
                {item.name}
              </button>
            ))}
          </div>
        ) : (
          <p className="mu">Nobody yet. Choose who we should keep an eye on.</p>
        )}
        <Popover id={POPOVER} anchor={anchor} align="end" className="wide" label="Who to watch">
          <small className="pmh">We read their pages every morning</small>
          <div className="wch">
            {items.map((item) => (
              <label key={item.id}>
                <input
                  type="checkbox"
                  checked={item.watching === true}
                  onChange={() => watch(item.id)}
                />
                <ItemMark name={item.name} size={20} />
                {item.name}
              </label>
            ))}
          </div>
        </Popover>
      </Section>
    </aside>
  );
}
