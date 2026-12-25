"use client";

import { isNewAccount } from "@/lib/ledger/account";
import { nextRun, settingsStores } from "@/lib/ledger/settings-store";
import { weekLoad } from "@/lib/ledger/task-days";
import { handOver } from "@/lib/ledger/task-plans";
import type { TaskPlan } from "@/lib/ledger/task-plans";
import { autoIsOn, isReminder, switchAuto } from "@/lib/ledger/task-reminders";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { openTasks } from "@/lib/ledger/work";
import { autosNow } from "@/lib/ledger/work-truth";
import { takeBack } from "@/lib/ledger/work-write";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { Section } from "../ui/Section";

import { Switch } from "./Switch";

const BAR = 18;
const LOOKS = /^(Look for new |Compare \d+ price pages)/;

export function TasksAside({ plan }: { plan: TaskPlan }) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const settings = useStore(settingsStores.of(pipeline));
  const handed = work.tasks.filter((task) => plan.handed.includes(task.id));
  const week = weekLoad(openTasks(work).filter((task) => !plan.handed.includes(task.id)));
  const top = Math.max(3, ...week.map((day) => day.count));
  const finished = work.history.filter((entry) => entry.by === "You").slice(0, 3);
  return (
    <aside>
      <Section title="We do these for you">
        <ul className="wn">
          {autosNow(pipeline, work).map((task) => {
            const on = Boolean(task.planned) || autoIsOn(task.title, plan, settings);
            const when = LOOKS.test(task.title)
              ? nextRun(settings).replace(" at ", ", ")
              : task.when;
            const off =
              settings.remind || !isReminder(task.title)
                ? "Off. We leave this to you"
                : "Off. You turned reminders off";
            return (
              <li key={task.title}>
                <i className="ico">
                  <Icon name={on ? "bolt" : "pause"} size={15} />
                </i>
                <div>
                  <b>{task.title}</b>
                  <small>{on ? when : off}</small>
                </div>
                <Switch
                  on={on}
                  label={task.title}
                  onChange={(next) => {
                    const undoPlan = task.planned ? takeBack(pipeline, task.planned) : null;
                    const undoAuto = switchAuto(pipeline, task.title, next);
                    const undo = () => {
                      undoAuto();
                      undoPlan?.();
                    };
                    if (!next) showToast("Off. We do not do this any more", undo);
                  }}
                />
              </li>
            );
          })}
          {handed.map((task) => (
            <li key={task.id}>
              <i className="ico">
                <Icon name="bell" size={15} />
              </i>
              <div>
                <b>{task.title}</b>
                <small>We tell you on {task.due}</small>
              </div>
              <Switch
                on
                label={task.title}
                onChange={() =>
                  showToast("Back in your own list", handOver(pipeline, task.id, false))
                }
              />
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Your week">
        <div className="wkc">
          {week.map((entry, index) => (
            <span key={entry.day} className={index === 0 ? "on" : ""}>
              <small>{entry.day}</small>
              <i style={{ height: Math.max(3, (entry.count / top) * 3 * BAR) }} />
              <b>{entry.count}</b>
            </span>
          ))}
        </div>
        <p className="fn">Tasks for each day</p>
      </Section>
      {finished.length ? (
        <Section title={isNewAccount(work) ? "Done today" : "Done since Friday"}>
          <ul className="wnt">
            {finished.map((entry) => (
              <li key={entry.id}>
                <Icon name="check" size={15} />
                <span>
                  <b>{entry.title}</b>
                  <small>{entry.time}</small>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </aside>
  );
}
