"use client";

import { useEffect, useState } from "react";

import { Button } from "../ui/Button";

interface IntroPracticeProps {
  seconds: number;
  onDone: () => void;
}

/** A stopwatch beside the words. Tells how close the person was to the length we aim for. */
export function IntroPractice({ seconds, onDone }: IntroPracticeProps) {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTime((now) => now + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const far = time - seconds;
  const result =
    Math.abs(far) <= 3
      ? `${time} seconds. Just right.`
      : far > 0
        ? `${time} seconds. A bit slow, or you added words. Try once more.`
        : `${time} seconds. That was fast. Take a breath after each line.`;
  return (
    <div className="f1" role="status">
      {running ? <span className="sn" /> : null}
      <b>{running ? `Say it out loud. ${time} of ${seconds} seconds` : result}</b>
      <span className="gx" />
      <Button
        look="primary"
        icon={running ? "check" : "redo"}
        onClick={() => {
          if (!running) setTime(0);
          setRunning(!running);
        }}
      >
        {running ? "I said it" : "Try again"}
      </Button>
      <Button onClick={onDone}>Close practice</Button>
    </div>
  );
}
