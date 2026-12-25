"use client";

import { copyText } from "@/lib/ledger/own-files";
import { itemBehind, namesBehind } from "@/lib/ledger/note-names";
import type { Notification } from "@/lib/ledger/types";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { changeWork } from "@/lib/ledger/work";
import { messageBehind } from "@/lib/ledger/work-links";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useLedgerAction } from "../shell/use-ledger-action";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";

export function NoteRow({ note, first }: { note: Notification; first: boolean }) {
  const { pipeline, data } = usePipeline();
  const work = useWork();
  const act = useLedgerAction();
  const openMessage = useOpenMessage();
  const message = messageBehind(pipeline, note.id);
  const item = work.items.find((entry) => entry.name === itemBehind(pipeline, note.id));
  const copies = note.action.kind === "say";

  const setFresh = (fresh: boolean) =>
    changeWork(pipeline, (current) => ({
      ...current,
      notifications: current.notifications.map((entry) =>
        entry.id === note.id ? { ...entry, fresh } : entry,
      ),
    }));
  const copyMessage = async () => {
    const about = work.messages.find((message) => note.title.startsWith(message.about));
    const draft = about?.draft ?? data.draft;
    const lines = [draft.greeting, ...draft.body.map((line) => line.text)];
    const copied = await copyText(lines.join("\n\n"));
    showToast(copied ? "Copied. Paste it into their form" : "Your browser did not let us copy");
  };
  const open = () => {
    if (note.fresh) setFresh(false);
    if (copies) void copyMessage();
    else if (message) openMessage(message);
    else if (namesBehind(pipeline, note.id)) openPanel("names", note.id);
    else if (item) openPanel("item", String(item.index));
    else act(note.action);
  };
  const remove = () =>
    showToast(
      "Removed",
      changeWork(pipeline, (current) => ({
        ...current,
        notifications: current.notifications.filter((entry) => entry.id !== note.id),
      })),
    );

  return (
    <div className={`ntr ${note.fresh ? "new" : ""}`}>
      <i className="ico">
        <Icon name={note.icon} size={16} />
      </i>
      <div>
        <b>
          {note.title}
          {note.fresh ? <span className="sr">, not read yet</span> : null}
        </b>
        <small>{note.text}</small>
      </div>
      <small className="tm0">{note.time}</small>
      <Button small look={first ? "primary" : "plain"} onClick={open}>
        {copies ? "Copy the text" : note.label}
      </Button>
      <span className="nta">
        <IconButton
          icon={note.fresh ? "check" : "bell"}
          size={16}
          label={note.fresh ? "Mark as read" : "Mark as not read"}
          onClick={() => setFresh(!note.fresh)}
        />
        <IconButton icon="x" size={16} label="Remove this" onClick={remove} />
      </span>
    </div>
  );
}
