"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { skillsStore } from "@/lib/ledger/own-skills";
import type { Skill } from "@/lib/ledger/own-skills";
import { addTask, hasTask } from "@/lib/ledger/own-work";
import { pageHref } from "@/lib/ledger/routes";
import { showToast } from "@/lib/ledger/ui-store";
import { PORTFOLIO } from "@/lib/ledger/work-settled";

import { useWork } from "../shell/use-work";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Section } from "../ui/Section";

import { LinkField } from "./LinkField";

interface SkillGapsProps {
  missing: Skill[];
  added: string[];
}

const REMINDER = "Look at motion design again";
const setAdded = (added: string[]) => skillsStore.set((current) => ({ ...current, added }));

/** What to do about each skill that is not on the resume yet. */
export function SkillGaps({ missing, added }: SkillGapsProps) {
  const router = useRouter();
  const work = useWork();
  const [open, setOpen] = useState("");
  const have = (name: string) => {
    setAdded([...added, name]);
    showToast(`${name} counts as shown now`, () => setAdded(added));
  };
  const main = (skill: Skill) => {
    if (skill.steps) {
      setOpen(open === skill.name ? "" : skill.name);
      return;
    }
    if (skill.name !== "Motion design") {
      router.push(pageHref("job", "resume"));
      return;
    }
    const undo = addTask("job", { title: REMINDER, about: "Motion design", due: "1 March" });
    showToast("On your tasks for 1 March", undo);
  };
  const label = (skill: Skill) => {
    if (skill.steps && open === skill.name) return "Hide the steps";
    if (skill.name === "Motion design" && hasTask(work, REMINDER)) return "On your tasks for March";
    return skill.button;
  };
  return (
    <aside>
      <Section
        title="Close the gap"
        side={<AskMenu id="skills" label="Ask" about="What jobs ask for" />}
      >
        {missing.length ? (
          <ul className="fx3">
            {missing.map((skill) => (
              <li key={skill.name}>
                <div className="f1">
                  <b>{skill.name}</b>
                  <span className="gx" />
                  <Chip tone={skill.time?.startsWith("One") ? "bl" : "no"}>{skill.time ?? ""}</Chip>
                </div>
                <small>{skill.advice}</small>
                {open === skill.name && skill.steps ? (
                  <ol className="own-ol">
                    {skill.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                ) : null}
                {skill.name === PORTFOLIO ? (
                  <LinkField about="What jobs ask for" />
                ) : (
                  <div className="rw">
                    <Button
                      small
                      disabled={skill.name === "Motion design" && hasTask(work, REMINDER)}
                      onClick={() => main(skill)}
                    >
                      {label(skill)}
                    </Button>
                    {open === skill.name && skill.steps ? (
                      <Button
                        small
                        disabled={hasTask(work, "Redraw ten buttons as one set")}
                        onClick={() =>
                          showToast(
                            "On your tasks for this weekend",
                            addTask("job", {
                              title: "Redraw ten buttons as one set",
                              about: skill.name,
                              due: "Saturday",
                              label: "See the steps",
                              action: { kind: "page", page: "asks" },
                            }),
                          )
                        }
                      >
                        Put it on my tasks
                      </Button>
                    ) : null}
                    <Button small look="quiet" icon="check" onClick={() => have(skill.name)}>
                      I have this
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mu">Nothing is left. Your resume shows them all.</p>
        )}
        {added.length ? (
          <Button small look="quiet" icon="undo" onClick={() => setAdded([])}>
            Take back what I marked
          </Button>
        ) : null}
      </Section>
    </aside>
  );
}
