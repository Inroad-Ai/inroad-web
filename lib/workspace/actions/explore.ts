import {
  DAY_MS,
  FOLLOWS_KEY,
  LIVE_MOVES_KEY,
  NO_FOLLOWS,
  NO_MOVES,
  NO_SAVED,
  SAVED_KEY,
  type SavedItem,
} from "../explore-state";
import type { Move } from "../fixtures/explore";
import { readShared, readUser, writeShared, writeUser } from "../store";
import type { MockAction } from "../types";

function saveMany(items: Omit<SavedItem, "savedAt">[], daysAgo: number) {
  const current = readUser<SavedItem[]>(SAVED_KEY, NO_SAVED);
  const fresh = items
    .filter((i) => !current.some((c) => c.id === i.id))
    .map((i) => ({ ...i, savedAt: Date.now() - daysAgo * DAY_MS }));
  writeUser(SAVED_KEY, [...current, ...fresh]);
}

/** Scenario buttons for the mock panel. */
export const exploreActions: MockAction[] = [
  {
    id: "explore-save-three",
    label: "Explore: save SaltGrid, Rebatt and GridMind",
    hint: "Fills Saved for the signed-in user with three companies.",
    run: () =>
      saveMany(
        [
          {
            id: "company:saltgrid",
            kind: "Company",
            label: "SaltGrid",
            href: "/companies/saltgrid",
          },
          { id: "company:rebatt", kind: "Company", label: "Rebatt", href: "/companies/rebatt" },
          {
            id: "company:gridmind",
            kind: "Company",
            label: "GridMind",
            href: "/companies/gridmind",
          },
        ],
        3,
      ),
  },
  {
    id: "explore-follow-amira",
    label: "Explore: follow Dr. Amira H.",
    hint: "Adds her to People you follow in the movement feed.",
    run: () => {
      const current = readUser<string[]>(FOLLOWS_KEY, NO_FOLLOWS);
      if (!current.includes("dr-amira-h")) writeUser(FOLLOWS_KEY, [...current, "dr-amira-h"]);
    },
  },
  {
    id: "explore-ferrocell-pilot",
    label: "Explore: FerroCell announces a pilot",
    hint: "Adds a new row at the top of the climate tech movement feed.",
    run: () => {
      const live = readShared<Move[]>(LIVE_MOVES_KEY, NO_MOVES);
      if (live.some((m) => m.id === "live-ferrocell")) return;
      writeShared(LIVE_MOVES_KEY, [
        {
          id: "live-ferrocell",
          industry: "climate-tech",
          daysAgo: 0,
          kind: "Launches",
          text: "FerroCell announced a pilot with a second grid operator",
          source: "public",
          sourceName: "ferrocell.test/news",
          companyId: "ferrocell",
        },
        ...live,
      ]);
    },
  },
  {
    id: "explore-clear",
    label: "Explore: clear saves and follows",
    hint: "Resets Saved, Follow and Continue where you left off.",
    run: () => {
      writeUser(SAVED_KEY, NO_SAVED);
      writeUser(FOLLOWS_KEY, NO_FOLLOWS);
      writeUser("ex:last", null);
    },
  },
];
