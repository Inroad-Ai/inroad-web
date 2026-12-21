"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { Ic } from "@/components/ui/kit";
import { THEME_OPTIONS } from "@/components/ui/ThemeToggle";
import { useSignOut } from "@/hooks/useSignOut";
import { useTheme } from "@/hooks/useTheme";
import { useAsk } from "@/components/composed/ask/AskProvider";
import { FEATURES } from "@/lib/features";
import { navFor } from "@/lib/journeys/config";
import { useGoals } from "@/lib/workspace/goals";

import type { PaletteCommand } from "./palette.types";

/** Every area for the active goal, plus the actions that make sense anywhere. */
export function usePaletteCommands(): PaletteCommand[] {
  const router = useRouter();
  const { preference, setPreference } = useTheme();
  const { signOut } = useSignOut();
  const { journey } = useGoals();
  const { show } = useAsk();

  return useMemo(() => {
    const { main, you } = navFor(journey);
    const pages: PaletteCommand[] = [...main, ...you].map(({ href, label, icon }) => ({
      id: `go:${href}`,
      group: "Go to",
      label,
      icon: <Ic n={icon} size="s" />,
      run: () => router.push(href),
    }));

    const themes: PaletteCommand[] = THEME_OPTIONS.map(({ value, label, Icon }) => ({
      id: `theme:${value}`,
      group: "Actions",
      label: `Use ${label.toLowerCase()} theme`,
      hint: value === preference ? "Current" : undefined,
      icon: <Icon />,
      run: () => setPreference(value),
    }));

    const ask = FEATURES.askInroad
      ? [
          {
            id: "action:ask",
            group: "Actions" as const,
            label: "Ask Inroad",
            hint: "Ctrl J",
            icon: <Ic n="spark" size="s" />,
            run: () => show(),
          },
        ]
      : [];

    return [
      ...ask,
      ...pages,
      ...themes,
      {
        id: "action:sign-out",
        group: "Actions",
        label: "Sign out",
        icon: <Ic n="arrow" size="s" />,
        run: () => void signOut(),
      },
    ];
  }, [router, preference, setPreference, signOut, journey, show]);
}
