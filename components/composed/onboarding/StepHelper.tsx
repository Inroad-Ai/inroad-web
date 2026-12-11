"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";

export function StepHelper({
  busy,
  error,
  onFinish,
}: {
  busy: boolean;
  error: string | null;
  onFinish: (offer: string | null, visible: boolean) => void;
}) {
  const [offer, setOffer] = useState("");
  const [visible, setVisible] = useState(false);
  const saved = offer.trim().length > 0;

  return (
    <div className="max-w-[660px]">
      <h1 className="text-balance font-display text-title text-ink">
        What can you help others with?
      </h1>
      <p className="mt-3 text-sm text-ink-muted">
        Optional. Other people on Inroad may ask you for a short intro or advice.
      </p>
      <Textarea
        aria-label="What can you help others with?"
        className="mt-6"
        value={offer}
        onChange={(e) => setOffer(e.target.value)}
      />
      <div className="mt-4 flex items-center gap-3">
        <Switch
          checked={visible && saved}
          disabled={!saved}
          onChange={setVisible}
          label="Visible in the helper pool"
        />
        <span className="text-sm text-ink">Visible in the helper pool</span>
      </div>
      {!saved ? (
        <p className="mt-2 text-xs text-ink-muted">Off until you write something and save.</p>
      ) : null}
      {error ? (
        <Notice boxed className="mt-6">
          {error}
        </Notice>
      ) : null}
      <div className="mt-8 flex gap-3">
        <Button loading={busy} disabled={!saved} onClick={() => onFinish(offer.trim(), visible)}>
          Save
        </Button>
        <Button variant="ghost" disabled={busy} onClick={() => onFinish(null, false)}>
          Skip for now
        </Button>
      </div>
    </div>
  );
}
