"use client";

import { useRef } from "react";

import { hourLabel } from "@/lib/ledger/settings-store";

interface HourBarProps {
  lookAt: number;
  sendUntil: number;
  onChange: (hours: { lookAt: number; sendUntil: number }) => void;
}

type Handle = "look" | "send";

const LAST = 23;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The day in 24 parts. Both ends of the blue part can be dragged or moved with the arrow keys. */
export function HourBar({ lookAt, sendUntil, onChange }: HourBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const held = useRef<Handle | null>(null);

  const move = (handle: Handle, hour: number) => {
    if (handle === "send") {
      onChange({ lookAt, sendUntil: clamp(hour, lookAt + 1, LAST) });
      return;
    }
    const start = clamp(hour, 0, LAST - 1);
    onChange({ lookAt: start, sendUntil: Math.max(sendUntil, start + 1) });
  };
  const hourAt = (x: number) => {
    const box = bar.current?.getBoundingClientRect();
    return box ? clamp(Math.floor(((x - box.left) / box.width) * 24), 0, LAST) : lookAt;
  };
  const onKeyDown = (handle: Handle, now: number) => (event: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    move(handle, now + step);
  };

  return (
    <div
      className="hrs hrd"
      ref={bar}
      onPointerDown={(event) => {
        const hour = hourAt(event.clientX);
        const handle = Math.abs(hour - lookAt) <= Math.abs(hour - sendUntil) ? "look" : "send";
        held.current = handle;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(handle, hour);
      }}
      onPointerMove={(event) => {
        if (held.current) move(held.current, hourAt(event.clientX));
      }}
      onPointerUp={() => (held.current = null)}
      onPointerCancel={() => (held.current = null)}
    >
      {HOURS.map((hour) => (
        <i
          key={hour}
          className={hour > lookAt && hour <= sendUntil ? "sd1" : undefined}
          data-h={hour % 6 ? undefined : String(hour).padStart(2, "0")}
          style={{ gridColumn: hour + 1 }}
        />
      ))}
      <i
        className="on"
        role="slider"
        tabIndex={0}
        aria-label="When we look"
        aria-valuemin={0}
        aria-valuemax={LAST - 1}
        aria-valuenow={lookAt}
        aria-valuetext={hourLabel(lookAt)}
        style={{ gridColumn: lookAt + 1 }}
        onKeyDown={onKeyDown("look", lookAt)}
      />
      <i
        className="sd1 end"
        role="slider"
        tabIndex={0}
        aria-label="Messages go out until"
        aria-valuemin={lookAt + 1}
        aria-valuemax={LAST}
        aria-valuenow={sendUntil}
        aria-valuetext={hourLabel(sendUntil + 1)}
        style={{ gridColumn: sendUntil + 1 }}
        onKeyDown={onKeyDown("send", sendUntil)}
      />
    </div>
  );
}
