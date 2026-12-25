"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False on the server and while the page wakes up, then true. Before that we only have the
 * untouched example, so anything the person can change waits for this.
 */
export const useSaved = (): boolean =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
