"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Menu } from "@/components/ui/Menu";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import {
  callIsOver,
  callTime,
  cardAge,
  cardLine,
  firstName,
  firstWords,
  historySteps,
  owedBy,
  type BoardColumn,
} from "@/lib/data/conversations";
import { readyLine } from "@/lib/data/calls";

function Line({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <p className="mt-1 flex items-center gap-2 text-xs text-ink">
      <span className="text-accent">
        <Ic n={icon} size="s" />
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}

function Foot({ age, children }: { age: string; children?: ReactNode }) {
  if (!age && !children) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {children}
      <span className="ml-auto whitespace-nowrap text-xs text-ink-muted">{age}</span>
    </div>
  );
}

function Action({ href, main, children }: { href: string; main?: boolean; children: ReactNode }) {
  return (
    <Button
      href={href}
      size="sm"
      variant={main ? "primary" : "quiet"}
      className="min-w-0 max-w-full border-solid max-sm:h-11"
    >
      <span className="truncate">{children}</span>
    </Button>
  );
}

function History({ person }: { person: MeetPerson }) {
  const steps = historySteps(person);
  if (!steps.length) return null;
  return (
    <ol className="mt-2 grid gap-1.5 border-l-2 border-success/30 pl-3 text-xs text-ink">
      {steps.map((step) => (
        <li key={step.label} className="flex gap-2">
          {step.date ? (
            <span className="w-14 shrink-0 text-ink-muted">{step.date}</span>
          ) : (
            <span className="w-14 shrink-0 text-ink-muted">Next</span>
          )}
          <span className="min-w-0 break-words">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

function CallMenu({ person }: { person: MeetPerson }) {
  const router = useRouter();
  const base = `/conversations/${person.id}`;
  return (
    <Menu
      label={`More for the call with ${person.name}`}
      trigger={<Ic n="dots" size="s" />}
      triggerClassName="grid h-8 w-8 place-items-center rounded-sm text-ink-muted hover:bg-surface-raised max-sm:h-11 max-sm:w-11"
      items={[
        { key: "move", label: "Change the time", onSelect: () => router.push(base) },
        { key: "after", label: "After the call", onSelect: () => router.push(`${base}/after`) },
      ]}
    />
  );
}

function NotNowButton({ onPress }: { onPress: () => void }) {
  return (
    <Button
      type="button"
      size="sm"
      variant="quiet"
      className="border-solid max-sm:h-11"
      onClick={onPress}
    >
      Not now
    </Button>
  );
}

export function BoardCard({
  person,
  column,
  onNotNow,
}: {
  person: MeetPerson;
  column: BoardColumn;
  onNotNow: (person: MeetPerson) => void;
}) {
  const base = `/conversations/${person.id}`;
  const meeting = person.meeting;
  const booked = column === "call_booked" ? meeting : null;
  const over = booked ? callIsOver(booked) : false;
  const owed = column === "met" ? owedBy(meeting) : [];
  const age = cardAge(person, column);
  const tone = owed.length
    ? "border-warning/40 bg-warning-subtle/30"
    : column === "answered" || column === "call_booked"
      ? "border-accent-line bg-paper ring-2 ring-accent-subtle"
      : "border-line-strong bg-paper";
  const line = owed[0] ? `You owe: ${owed[0].text}` : booked ? "" : cardLine(person);
  const ready = readyLine(booked?.prep?.checklist);

  return (
    <li className={`min-w-0 rounded-card border px-3 py-2.5 text-sm shadow-sm ${tone}`}>
      <Link
        href={base}
        title={person.name}
        className="flex min-w-0 items-center gap-2 rounded-sm font-sans-semibold text-ink underline-offset-4 hover:underline max-sm:min-h-11"
      >
        <Avatar name={person.name} size="sm" />
        <span className="line-clamp-2 min-w-0 break-words">{person.name}</span>
      </Link>
      {line ? <p className="mt-1.5 break-words text-ink-muted">{line}</p> : null}

      {column === "written" ? (
        <div className="mt-2">
          <Action href={`/messages/new?person=${person.id}`}>Read the message</Action>
          {/* The day sits under the button; its line is kept when there is none. */}
          <p className={`mt-1.5 text-right text-xs text-ink-muted ${age ? "" : "max-sm:hidden"}`}>
            {age || "\u00a0"}
          </p>
        </div>
      ) : null}
      {column === "answered" && person.answer?.their_text ? (
        <blockquote className="mt-2 break-words border-l-2 border-accent-line pl-2 text-ink">
          {firstWords(person.answer.their_text)}
        </blockquote>
      ) : null}
      {column === "sent" ? (
        <Foot age={age}>
          <NotNowButton onPress={() => onNotNow(person)} />
        </Foot>
      ) : null}
      {column === "answered" ? (
        <Foot age={age}>
          <Action href={base} main>
            Answer {firstName(person.name)}
          </Action>
          <NotNowButton onPress={() => onNotNow(person)} />
        </Foot>
      ) : null}
      {booked ? (
        <>
          <Line icon="cal">{callTime(booked.starts_at)}</Line>
          {ready ? <Line icon="check">{ready}</Line> : null}
          {booked.prep?.aim ? (
            <div className="mt-2">
              <p className="text-xs text-ink-muted">Your aim</p>
              <p className="break-words text-ink">{booked.prep.aim}</p>
            </div>
          ) : null}
          {over ? (
            <p className="mt-2 text-ink">The time of this call has passed. How did it go?</p>
          ) : null}
          <div className="mt-2 flex items-center gap-1">
            <Action href={over ? `${base}/after` : `${base}/before`} main>
              {over ? "After the call" : "Prepare the call"}
            </Action>
            <CallMenu person={person} />
          </div>
          <Foot age={age} />
        </>
      ) : null}
      {column === "met" ? (
        <>
          <History person={person} />
          <Foot age={age}>
            <Action href={`${base}/after`} main={owed.length > 0}>
              See what is next
            </Action>
          </Foot>
        </>
      ) : null}
    </li>
  );
}
