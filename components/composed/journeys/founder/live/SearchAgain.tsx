"use client";

import type { ProductRef } from "@/lib/data/founder";

import { StartConfirm } from "./StartConfirm";

/** A new search for everything. It adds to the lists instead of replacing them. */
export function SearchAgain(props: {
  target: ProductRef;
  /** The words on the button that asks. */
  label?: string;
  variant?: "primary" | "quiet";
  size?: "sm" | "md";
}) {
  return <StartConfirm {...props} task="all" />;
}
