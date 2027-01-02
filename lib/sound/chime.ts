"use client";

import { readStorage, writeStorage } from "@/lib/browser-storage";

const KEY = "finish-chime";

export type ChimeChoice = "on" | "off";

export function getChimeChoice(): ChimeChoice | null {
  const raw = readStorage(KEY);
  return raw === "on" || raw === "off" ? raw : null;
}

export function setChimeChoice(choice: ChimeChoice): void {
  writeStorage(KEY, choice);
}

/** Two soft notes, ~300 ms in all, generated in the browser so no asset needs to ship. */
export function playChime(): void {
  if (typeof window === "undefined") return;
  if (getChimeChoice() !== "on") return;
  // Older Safari exposes the constructor behind a prefix.
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  let ctx: AudioContext;
  try {
    ctx = new Ctor();
  } catch {
    return;
  }
  const start = ctx.currentTime;
  tone(ctx, 880, start, 0.14);
  tone(ctx, 1320, start + 0.1, 0.18);
  // Close the context once the chime is done so it does not stay alive between finishes.
  window.setTimeout(() => {
    void ctx.close().catch(() => {});
  }, 500);
}

function tone(ctx: AudioContext, hz: number, at: number, dur: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = hz;
  // Soft attack and a short exponential decay: no click, no harshness.
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}
