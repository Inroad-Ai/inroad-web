"use client";

import { useState } from "react";

import { ROLES, inviteProblem, nameFromEmail } from "@/lib/ledger/settings-choices";
import type { TeamPerson } from "@/lib/ledger/settings-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { closePopover } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Face } from "../ui/Face";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { SettingMenu } from "./SettingMenu";
import { useSettings } from "./use-settings";

const NOTE: Record<PipelineKey, string> = {
  find: "Left a note on Harbor Health",
  job: "Left a note on your resume",
  meet: "Left a note on Daniel Osei",
  map: "Left a note on your brief",
};

export function SetPeople() {
  const { pipeline } = usePipeline();
  const { settings, save } = useSettings();
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const { people } = settings;
  const change = (person: TeamPerson, next: TeamPerson | null, said: string) =>
    save(
      {
        people: people.flatMap((entry) =>
          entry.email === person.email ? (next ? [next] : []) : [entry],
        ),
      },
      said,
    );
  const invite = (event: React.FormEvent) => {
    event.preventDefault();
    const to = email.trim();
    const wrong = inviteProblem(to, people);
    setProblem(wrong);
    if (wrong) return;
    setEmail("");
    save(
      { people: [...people, { name: nameFromEmail(to), email: to, role: "read", waiting: true }] },
      `${to} is on your list`,
    );
  };
  const did = [
    { what: NOTE[pipeline], when: "Yesterday" },
    { what: "Opened your report", when: "Friday" },
  ];
  return (
    <>
      <section className="bxs stb">
        <h2 className="big2">People</h2>
        <div className="str">
          <span className="f1">
            <Face name={settings.name || "You"} size={30} />
            <span>
              <b>{settings.name || "No name yet"}</b>
              <small>You. Can do everything</small>
            </span>
          </span>
        </div>
        {people.map((person) => {
          const role = ROLES.find((entry) => entry.key === person.role) ?? ROLES[0];
          const leave = person.waiting ? "Take off the list" : `Remove ${person.name}`;
          return (
            <div key={person.email} className="str">
              <span className="f1">
                <Face name={person.name} size={30} />
                <span>
                  <b>{person.name}</b>
                  <small>{person.waiting ? `Not joined yet: ${person.email}` : role?.can}</small>
                </span>
              </span>
              <SettingMenu
                id={`role-${person.email}`}
                label={`What ${person.name} can do`}
                value={role?.label ?? ""}
                options={ROLES.map((entry) => entry.label)}
                onPick={(label) => {
                  const next = ROLES.find((entry) => entry.label === label);
                  if (next)
                    change(person, { ...person, role: next.key }, `${person.name}: ${next.can}`);
                }}
              >
                <button
                  type="button"
                  className="dgr"
                  onClick={() => {
                    closePopover();
                    change(person, null, `${person.name} cannot see your lists now`);
                  }}
                >
                  <Icon name="trash" size={15} />
                  {leave}
                </button>
              </SettingMenu>
            </div>
          );
        })}
        <form className="ask" onSubmit={invite} noValidate>
          <input
            type="email"
            aria-label="Email of the person"
            aria-invalid={problem ? true : undefined}
            aria-describedby="invite-problem"
            autoComplete="off"
            placeholder="Email of the person"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setProblem("");
            }}
          />
          <Button type="submit" disabled={!email.trim()}>
            Add this person
          </Button>
        </form>
        <p className="fn">This is an early version. It adds the person here, but sends no email.</p>
        <p className="fn" id="invite-problem" role="status">
          {problem}
        </p>
      </section>
      <Section title="What people did">
        {people.some((person) => person.name === "Omar Siddiqui") ? (
          <ul className="ny2 pl0">
            {did.map((entry) => (
              <li key={entry.what}>
                <Face name="Omar Siddiqui" size={30} />
                <div>
                  <b>{entry.what}</b>
                  <small>Omar Siddiqui</small>
                </div>
                <small>{entry.when}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mu">Nothing yet. Notes from people you invite show here.</p>
        )}
      </Section>
    </>
  );
}
