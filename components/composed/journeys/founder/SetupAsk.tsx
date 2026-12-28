"use client";

import { AskProvider, useAsk } from "@/components/composed/ask/AskProvider";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { FEATURES } from "@/lib/features";

function Open() {
  const { show } = useAsk();
  return (
    <Button size="sm" variant="quiet" className="max-sm:h-11" onClick={() => show()}>
      <Ic n="spark" size="s" />
      <span className="max-sm:hidden">Ask Inroad</span>
      <span className="sm:hidden">Ask</span>
    </Button>
  );
}

/** Setup sits outside the dashboard, so it carries its own Ask panel. */
export function SetupAsk() {
  if (!FEATURES.askInroad) return null;
  return (
    <AskProvider>
      <Open />
    </AskProvider>
  );
}
