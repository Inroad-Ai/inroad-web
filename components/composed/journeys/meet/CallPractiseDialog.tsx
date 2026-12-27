"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import type { CallPrep } from "@/lib/api-client/meet-calls-pending";

const two = (n: number) => String(n).padStart(2, "0");

/** Her aim and her lines in big type, with a clock. */
export function CallPractiseDialog({
  open,
  prep,
  onClose,
}: {
  open: boolean;
  prep: CallPrep;
  onClose: () => void;
}) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [taken, setTaken] = useState(0);
  const running = useElapsedSeconds(startedAt);
  const seconds = startedAt === null ? taken : running;

  function toggle() {
    if (startedAt === null) return setStartedAt(Date.now());
    setTaken(running);
    setStartedAt(null);
  }

  function close() {
    setStartedAt(null);
    setTaken(0);
    onClose();
  }

  return (
    <Modal open={open} onClose={close} title="Practise out loud">
      <p className="text-lg font-sans-semibold text-ink">{prep.aim}</p>
      <ol className="mt-3 grid list-decimal gap-2 pl-5 text-lg text-ink">
        {prep.say?.map((line) => (
          <li key={line.text}>{line.text}</li>
        ))}
      </ol>
      <p role="timer" className="mt-4 font-mono text-2xl text-ink">
        {two(Math.floor(seconds / 60))}:{two(seconds % 60)}
      </p>
      <p className="text-sm text-ink-muted">Nothing is recorded. Say it to the room.</p>
      <div className="mt-4 flex gap-2">
        <Button type="button" className="max-sm:h-11" onClick={toggle}>
          {startedAt === null ? "Start" : "Stop"}
        </Button>
        <Button type="button" variant="quiet" className="border-solid max-sm:h-11" onClick={close}>
          Close
        </Button>
      </div>
    </Modal>
  );
}
