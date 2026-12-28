"use client";

import { useEffect, useState } from "react";

import { sendErrorText } from "@/lib/data/outreach";
import { useHeldSends } from "@/lib/data/held-sends";
import { dropSend, type HeldSend } from "@/lib/outreach/held-sends";

/** Every send still waiting to leave, with Undo, on whichever screen you are. `aboveTabs`:
 * a phone has a bar at the bottom, and this must not cover it. */
export function HeldSendsBar({ aboveTabs = false }: { aboveTabs?: boolean }) {
  const sends = useHeldSends();
  const unsent = sends.some((s) => s.status === "holding" || s.status === "sending");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!unsent) return;
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 500);
    // Leaving now drops it unsent, so the browser asks first.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(tick);
      window.removeEventListener("beforeunload", warn);
    };
  }, [unsent]);

  if (!sends.length) return null;
  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-[60] mx-auto grid max-w-md gap-2 ${aboveTabs ? "max-md:bottom-tabbar" : ""}`}
    >
      {sends.map((send) => (
        <Row key={send.key} send={send} now={now} />
      ))}
    </div>
  );
}

function Row({ send, now }: { send: HeldSend; now: number }) {
  const seconds = Math.max(1, Math.ceil((send.at - now) / 1000));
  const text = {
    holding: `${send.waiting} in ${seconds}s.`,
    sending: `${send.waiting} now.`,
    sent: send.done,
    failed: sendErrorText(send.error),
  }[send.status];
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-md border border-line-strong bg-surface p-3 text-sm text-ink shadow-pop"
    >
      {/* The countdown is not re-announced every second. */}
      <span className="min-w-0 flex-1 break-words" aria-live="off">
        {text}
      </span>
      {send.status === "sending" ? null : (
        <button
          type="button"
          className="shrink-0 font-sans-semibold touch:min-h-11 touch:px-2 underline underline-offset-4"
          onClick={() => dropSend(send.key)}
        >
          {send.status === "holding" ? "Undo" : "Close"}
        </button>
      )}
    </div>
  );
}
