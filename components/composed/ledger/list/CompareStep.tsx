"use client";

import type { Item } from "@/lib/ledger/types";

import { useOpenMessage } from "../home/use-open-message";
import { Button } from "../ui/Button";

import { useItemStep } from "./use-item-step";

interface CompareStepProps {
  item: Item;
  /** Words for this one comparison. Without them the usual next step shows. */
  label?: string;
  message?: string;
  icon: string;
}

export function CompareStep({ item, label, message, icon }: CompareStepProps) {
  const step = useItemStep(item);
  const openMessage = useOpenMessage();
  return (
    <Button
      look="primary"
      icon={label ? icon : step.icon}
      onClick={() => (message ? openMessage(message) : step.run())}
    >
      {label ?? step.label}
    </Button>
  );
}
