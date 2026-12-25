"use client";

import { useRouter } from "next/navigation";

import { leaveOut, remindAbout, setWatching } from "@/lib/ledger/list-actions";
import { pageHref } from "@/lib/ledger/routes";
import type { Item } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { writeFirst } from "@/lib/ledger/work-letters";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

const NUMBERS = ["none", "one", "both", "three", "four", "five", "six"];
const COMPARE_MOST = 4;

/** What can be done with every picked row at once. */
export function PickedBar({ picked, onDone }: { picked: Item[]; onDone: () => void }) {
  const { pipeline, info } = usePipeline();
  const { messages } = useWork();
  const router = useRouter();
  const openMessage = useOpenMessage();
  const isMap = pipeline === "map";
  const count = picked.length;
  const ready = messages.filter(
    (message) => message.status === "waiting" && picked.some((item) => item.name === message.about),
  );
  const fresh = picked.filter((item) => item.stage === "New");
  /** Says whose text it is when only one of the picked has one. */
  const words = (names: string[]) => {
    if (names.length !== 1) return `the ${names.length} ${info.draftWord}s`;
    return `the ${info.draftWord}${count > 1 ? ` to ${names[0]}` : ""}`;
  };
  const canCompare = count > 1 && count <= COMPARE_MOST;
  const compare = () =>
    router.push(`${pageHref(pipeline, "cmp")}?items=${picked.map((item) => item.index).join(",")}`);
  const allWatched = picked.every((item) => item.watching);

  return (
    <div className="sbr" role="status">
      <b>{count} picked</b>
      {isMap || !ready.length ? null : (
        <Button small look="primary" icon="mail" onClick={() => openMessage(ready[0]?.id ?? "")}>
          {`Read ${words(ready.map((message) => message.about))}`}
        </Button>
      )}
      {!isMap && !ready.length && fresh.length ? (
        <Button
          small
          look="primary"
          icon="edit"
          onClick={() => {
            const ids = fresh.map((item) => writeFirst(pipeline, item));
            openMessage(ids[0] ?? "");
          }}
        >
          {`Write ${words(fresh.map((item) => item.name))}`}
        </Button>
      ) : null}
      {canCompare ? (
        <Button small look={isMap ? "primary" : "plain"} icon="split" onClick={compare}>
          {isMap ? `Compare these ${count}` : `Compare the ${count}`}
        </Button>
      ) : null}
      {isMap ? (
        <Button
          small
          icon="clock"
          onClick={() => {
            const undo = setWatching(pipeline, picked, !allWatched);
            showToast(allWatched ? "We stop watching them" : "We tell you when they change", undo);
            onDone();
          }}
        >
          {`${allWatched ? "Stop watching" : "Watch"} ${count > 2 ? "all " : ""}${NUMBERS[count] ?? "of them"}`}
        </Button>
      ) : (
        <Button
          small
          icon="clock"
          onClick={() => {
            showToast("It is on your tasks", remindAbout(pipeline, picked));
            onDone();
          }}
        >
          {pipeline === "job" ? "Remind me before they close" : "Remind me on Friday"}
        </Button>
      )}
      <Button
        small
        icon="x"
        onClick={() => {
          const undo = leaveOut(pipeline, picked);
          showToast(
            `${count === 1 ? picked[0]?.name : `${count} are`}${count === 1 ? " is" : ""} off your list`,
            undo,
          );
          onDone();
        }}
      >
        Leave out
      </Button>
      <IconButton icon="x" label="Pick none" onClick={onDone} />
    </div>
  );
}
