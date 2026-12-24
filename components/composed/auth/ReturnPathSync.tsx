"use client";

import { useEffect } from "react";

import { rememberReturnPath } from "@/lib/return-path";

/** Keeps the page a visitor was sent away from, so sign-in (email or Google) can return there.
 * Opening the sign-in screen without one clears an older value. */
export function ReturnPathSync({ path }: { path: string | null }) {
  useEffect(() => rememberReturnPath(path), [path]);
  return null;
}
