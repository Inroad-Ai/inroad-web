"use client";

import { useEffect, useState } from "react";

import { useAsk } from "@/components/composed/ask/AskProvider";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { onRefusal } from "@/lib/payment-prompt";

/** Opens when something the person started needs credits or Pro, whatever screen it was on. */
export function PaymentPrompt() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => onRefusal(setMessage), []);
  const close = () => setMessage(null);
  const ask = useAsk();

  return (
    <Modal open={message !== null} onClose={close} title="You have reached your plan's limit">
      <p className="text-sm leading-relaxed text-ink-muted">{message}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          href="/settings#billing"
          size="sm"
          onClick={() => {
            close();
            // Left open, Ask would cover the plans.
            ask.hide();
          }}
        >
          See plans and credits
        </Button>
        <Button type="button" size="sm" variant="quiet" onClick={close}>
          Not now
        </Button>
      </div>
    </Modal>
  );
}
