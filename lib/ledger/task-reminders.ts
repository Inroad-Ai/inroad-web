import { saveSetting, settingsStores } from "./settings-store";
import type { Settings } from "./settings-store";
import { setAuto } from "./task-plans";
import type { TaskPlan } from "./task-plans";
import type { PipelineKey } from "./types";
import { changeWork, log } from "./work";

/** "Remind Tomas" goes to somebody else. "Remind you" is only a note to the person. */
export const isReminder = (title: string) => /^Remind (?!you\b)/.test(title);

export const autoIsOn = (title: string, plan: TaskPlan, settings: Pick<Settings, "remind">) =>
  !plan.autoOff.includes(title) && (settings.remind || !isReminder(title));

/** The switch for all reminders. It is written down in History too. */
export function setRemind(pipeline: PipelineKey, remind: boolean): () => void {
  const undoSetting = saveSetting(pipeline, { remind });
  const undoLog = changeWork(pipeline, (work) =>
    log(
      work,
      remind ? "You turned reminders on" : "You turned reminders off",
      remind ? "We write one after 9 days, you read it" : "Nobody gets a reminder now",
    ),
  );
  return () => {
    undoSetting();
    undoLog();
  };
}

/** Written down in History. Turning one reminder on also turns reminders on, because it could not go out without that. */
export function switchAuto(pipeline: PipelineKey, title: string, on: boolean): () => void {
  const wasOff = on && isReminder(title) && !settingsStores.of(pipeline).get().remind;
  const undoAll = wasOff ? setRemind(pipeline, true) : null;
  const undoOne = setAuto(pipeline, title, on);
  const undoLog = undoAll
    ? null
    : changeWork(pipeline, (work) =>
        log(
          work,
          `You turned ${on ? "on" : "off"}: ${title}`,
          on ? "We do this for you again" : "We do not do this any more",
        ),
      );
  return () => {
    undoLog?.();
    undoOne();
    undoAll?.();
  };
}
