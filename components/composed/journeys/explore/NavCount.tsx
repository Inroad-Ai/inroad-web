"use client";

import { useFollows, useSaved } from "./hooks";

/** Mounted only beside items that show a count, so other journeys read nothing. */
export function NavCount({ of }: { of: "saved" | "follows" }) {
  return of === "saved" ? <SavedCount /> : <FollowsCount />;
}

function SavedCount() {
  const { counts } = useSaved();
  return counts.total ? <span className="n">{counts.total}</span> : null;
}

function FollowsCount() {
  const { follows } = useFollows();
  return follows.length ? <span className="n">{follows.length}</span> : null;
}
