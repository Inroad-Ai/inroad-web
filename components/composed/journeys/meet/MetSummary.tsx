import type { CallChoosing, CallPerson } from "@/lib/api-client/meet-calls-pending";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { whatToDo } from "@/lib/data/calls";
import { firstName } from "@/lib/data/conversations";
import { useChoosing } from "@/lib/data/meet-people";
import { isNotRelevant } from "@/lib/data/meet-people-view";

import { CallCard } from "./CallCard";
import { MetBand } from "./MetBand";
import { PromiseList } from "./PromiseList";
import { WhatToDo } from "./WhatToDo";

/** The page once the call is saved. */
export function MetSummary({
  person,
  people,
  goalId,
}: {
  person: CallPerson;
  people: CallPerson[];
  goalId: string;
}) {
  const choosing = useChoosing(goalId);
  const wanted =
    choosing.status === "ready" ? (choosing.data as CallChoosing).people_to_meet : undefined;
  const met = people.filter(
    (p) => p.conversation === "met" && !isNotRelevant(p as MeetPerson),
  ).length;
  const quote = person.meeting?.quote;
  const remember = person.meeting?.remember ?? [];
  const side = Boolean(quote || remember.length);

  return (
    <div className="grid gap-4">
      <MetBand person={person} met={met} wanted={wanted} />
      <div className={`grid items-start gap-4 ${side ? "lg:grid-cols-call" : ""}`}>
        <div className="grid min-w-0 gap-4">
          <PromiseList goalId={goalId} person={person} />
          <WhatToDo todos={whatToDo(person, met, wanted)} />
        </div>
        {side ? (
          <aside className="grid min-w-0 gap-4">
            {quote ? (
              <CallCard title="In their words">
                <blockquote className="break-words text-lg text-ink">“{quote}”</blockquote>
                <p className="mt-2 text-xs text-ink-muted">{firstName(person.name)}, in the call</p>
              </CallCard>
            ) : null}
            {remember.length ? (
              <CallCard title="Worth remembering">
                <ul className="divide-y divide-line text-sm">
                  {remember.map((item) => (
                    <li key={item.title} className="break-words py-2.5">
                      <span className="block font-sans-semibold text-ink">{item.title}</span>
                      <span className="block text-ink-muted">{item.detail}</span>
                    </li>
                  ))}
                </ul>
              </CallCard>
            ) : null}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
