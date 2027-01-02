"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { Ic } from "@/components/ui/kit";
import { useSignOut } from "@/hooks/useSignOut";
import { useAsk } from "@/components/composed/ask/AskProvider";
import { FEATURES } from "@/lib/features";
import { navFor, SETTINGS_ITEM } from "@/lib/journeys/config";
import { useGoals } from "@/lib/workspace/goals";

import type { PaletteCommand } from "./palette.types";

/** Every area for the active goal, plus the actions that make sense anywhere. */
export function usePaletteCommands(): PaletteCommand[] {
  const router = useRouter();
  const { signOut } = useSignOut();
  const { journey } = useGoals();
  const { show } = useAsk();

  return useMemo(() => {
    const areas = navFor(journey)
      .flatMap((group) => group.items)
      .filter((item) => !item.action && !item.soon);
    const pages: PaletteCommand[] = [...areas, SETTINGS_ITEM].map(({ href, label, icon }) => ({
      id: `go:${href}`,
      group: "Go to",
      label,
      icon: <Ic n={icon} size="s" />,
      run: () => router.push(href),
    }));

    const ask = FEATURES.askInroad
      ? [
          {
            id: "action:ask",
            group: "Actions" as const,
            label: "Ask Introlee",
            hint: "Ctrl J",
            icon: <Ic n="spark" size="s" />,
            run: () => show(),
          },
        ]
      : [];

    return [
      ...ask,
      ...pages,
      {
        id: "action:sign-out",
        group: "Actions",
        label: "Sign out",
        icon: <Ic n="arrow" size="s" />,
        run: () => void signOut(),
      },
    ];
  }, [router, signOut, journey, show]);
}
