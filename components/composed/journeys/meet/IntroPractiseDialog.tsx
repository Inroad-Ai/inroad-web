"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Modal } from "@/components/ui/Modal";
import { clockTime } from "@/lib/data/meet-introduction";

/** The words large, and a clock against the time they should take. */
export function IntroPractiseDialog({
  items,
  target,
  onClose,
}: {
  items: { question?: string; text: string }[];
  /** Seconds the words take to say. */
  target: number;
  onClose: () => void;
}) {
  const [since, setSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (since === null) return;
    const timer = window.setInterval(() => setElapsed((Date.now() - since) / 1000), 250);
    return () => window.clearInterval(timer);
  }, [since]);

  const running = since !== null;
  return (
    <Modal open onClose={onClose} title="Practise out loud">
      <div className="grid gap-4">
        {items.map((item) => (
          <div key={item.question ?? item.text}>
            {item.question ? (
              <p className="text-sm font-sans-semibold text-accent-hover">{item.question}</p>
            ) : null}
            <p className="text-lg font-sans-medium text-ink">{item.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm text-ink-muted">
        <span role="timer" className="font-mono text-2xl text-ink">
          {clockTime(elapsed)}
        </span>{" "}
        of about {clockTime(target)}
      </p>
      <p className="mt-1 text-xs text-ink-muted">
        Nothing is recorded. This only runs a clock while you speak.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          autoFocus
          className="max-sm:h-11"
          icon={<Ic n={running ? "stop" : "play"} size="s" />}
          onClick={() => {
            if (running) return setSince(null);
            setElapsed(0);
            setSince(Date.now());
          }}
        >
          {running ? "Stop" : "Start"}
        </Button>
        <Button
          type="button"
          variant="quiet"
          className="border-solid max-sm:h-11"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </Modal>
  );
}
