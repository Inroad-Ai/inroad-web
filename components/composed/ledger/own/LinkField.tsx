"use client";

import { useId, useState } from "react";

import { showToast } from "@/lib/ledger/ui-store";
import { addPortfolio, looksLikeLink } from "@/lib/ledger/work-approvals";

import { useAsk } from "../shell/use-ask";
import { Button } from "../ui/Button";

/** Where the portfolio link goes in, next to help for somebody who has no page yet. */
export function LinkField({ about }: { about: string }) {
  const ask = useAsk();
  const id = useId();
  const [link, setLink] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <form
      className="lkf"
      onSubmit={(event) => {
        event.preventDefault();
        if (!looksLikeLink(link)) return setWrong(true);
        showToast(
          "Your link goes with every note that asks for it",
          addPortfolio("job", link.trim()),
        );
      }}
    >
      <label htmlFor={id}>Paste your link</label>
      <input
        id={id}
        type="text"
        inputMode="url"
        value={link}
        placeholder="hamza.example/work"
        aria-invalid={wrong}
        aria-describedby={wrong ? `${id}-wrong` : undefined}
        onChange={(event) => {
          setLink(event.target.value);
          setWrong(false);
        }}
      />
      {wrong ? (
        <small id={`${id}-wrong`} className="er" role="alert">
          This does not look like a link. Try name.example/work
        </small>
      ) : null}
      <div className="rw">
        <Button small look="primary" type="submit" disabled={!link.trim()}>
          Save the link
        </Button>
        <Button small onClick={() => ask("Write my portfolio page with me", about)}>
          Write the page with me
        </Button>
      </div>
    </form>
  );
}
