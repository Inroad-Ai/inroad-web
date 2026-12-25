"use client";

import { groupTasks } from "@/lib/ledger/task-days";
import { minutesFor, taskPlans } from "@/lib/ledger/task-plans";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { TaskList } from "./TaskList";
import { TasksAside } from "./TasksAside";
import { usePreparing } from "./use-preparing";
import { VoiceBar } from "./VoiceBar";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export function TasksPage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const plan = useStore(taskPlans.of(pipeline));
  const { view, retry } = usePageState(state);
  usePreparing(pipeline, plan.prepared);

  const mine = work.tasks.filter((task) => !plan.handed.includes(task.id));
  const done = mine.filter((task) => task.done).length;
  const today = mine.filter((task) => task.now && !task.done);
  const groups = groupTasks(plan.hideDone ? mine.filter((task) => !task.done) : mine);
  const dayOne = groups.find((group) => group.name === "Today");
  const later = groups.filter((group) => group !== dayOne);
  const face = view === "ready" && work.tasks.length === 0 ? "empty" : view;

  const headline = today.length
    ? `${WORDS[today.length] ?? today.length} ${today.length === 1 ? "thing" : "things"} today, about ${minutesFor(pipeline, today)} minutes`
    : "Nothing left for today";
  const hide = done ? (
    <button
      type="button"
      className="lk"
      onClick={() =>
        taskPlans.change(pipeline, (current) => ({ ...current, hideDone: !current.hideDone }))
      }
    >
      {plan.hideDone ? `Show ${done} done` : `Hide ${done} done`}
    </button>
  ) : null;

  return (
    <Page
      title="Tasks"
      icon="task"
      tip="Only things that need you. We do the rest"
      actions={
        <Button icon="plus" onClick={() => openPanel("task")}>
          Add a task
        </Button>
      }
    >
      {face === "load" ? <PageLoading shape="tasks" /> : null}
      {face === "fail" ? <PageFailed page="tasks" onRetry={retry} /> : null}
      {face === "empty" ? <PageEmpty page="tasks" /> : null}
      {face === "ready" ? (
        <div className="hg2">
          <div>
            <p className="big">{headline}</p>
            {dayOne ? (
              <Section title="Today" side={hide}>
                <TaskList tasks={dayOne.tasks} plan={plan} />
              </Section>
            ) : null}
            {later.length ? (
              <Section title="Later" side={dayOne ? null : hide} className="ltr">
                {later.map((group) => (
                  <div key={group.name}>
                    {later.length > 1 ? <h3>{group.name}</h3> : null}
                    <TaskList tasks={group.tasks} plan={plan} />
                  </div>
                ))}
              </Section>
            ) : null}
            {groups.length === 0 ? (
              <Section title="All done" side={hide}>
                <p>You can stop here. We tell you when something new needs you.</p>
              </Section>
            ) : null}
            <VoiceBar today={today.length} />
          </div>
          <TasksAside plan={plan} />
        </div>
      ) : null}
    </Page>
  );
}
