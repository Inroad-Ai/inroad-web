import { isShown, SKILLS } from "@/lib/ledger/own-skills";

import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

interface SkillBarsProps {
  total: number;
  added: string[];
  only: string;
  onPick: (name: string) => void;
}

/** One bar for each skill, with the count beside it. A skill you miss narrows the table below. */
export function SkillBars({ total, added, only, onPick }: SkillBarsProps) {
  return (
    <Section title={`In your ${total} jobs`}>
      <div className="skb">
        {SKILLS.map((skill) => {
          const shown = isShown(skill, added);
          const bar = (
            <>
              <i data-tip={`${skill.jobs} jobs ask for ${skill.name}`}>
                <em
                  className={shown ? "" : "no"}
                  style={{ width: `${Math.min(100, (skill.jobs / Math.max(total, 14)) * 100)}%` }}
                />
              </i>
              <b>{skill.jobs}</b>
            </>
          );
          return shown ? (
            <div key={skill.name}>
              <span>{skill.name}</span>
              {bar}
              <small className="ok">
                <Icon name="check" size={14} />
                You show it
              </small>
            </div>
          ) : (
            <div key={skill.name}>
              <span>{skill.name}</span>
              {bar}
              <button
                type="button"
                className="mi"
                aria-pressed={only === skill.name}
                data-tip={
                  only === skill.name ? "Show all jobs again" : "Show the jobs that miss only this"
                }
                onClick={() => onPick(only === skill.name ? "" : skill.name)}
              >
                <Icon name={only === skill.name ? "filter" : "plus"} size={14} />
                Not shown yet
              </button>
            </div>
          );
        })}
      </div>
      <div className="lgd">
        <span>
          <i className="own-has" />
          In your resume
        </span>
        <span>
          <i className="ht" />
          Not in your resume
        </span>
      </div>
    </Section>
  );
}
