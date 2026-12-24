import type { TaskPlan } from "@/lib/ledger/task-plans";
import type { Work } from "@/lib/ledger/work";

import { TaskRow } from "./TaskRow";

export function TaskList({ tasks, plan }: { tasks: Work["tasks"]; plan: TaskPlan }) {
  return (
    <ul className="tsk">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} prepared={plan.prepared[task.id]} />
      ))}
    </ul>
  );
}
