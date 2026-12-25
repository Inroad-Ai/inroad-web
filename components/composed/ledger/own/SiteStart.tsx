"use client";

import { useRef, useState } from "react";

import { readAddress, siteStore, SITE_PAGES } from "@/lib/ledger/own-site";

import { useLeaveState } from "../states/use-page-state";
import { Button } from "../ui/Button";

import { RunLine } from "./RunLine";
import { useRun } from "./use-run";

/** The first step of the website report: type the address, then watch it being read. */
export function SiteStart() {
  const leave = useLeaveState();
  const box = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [address, setAddress] = useState("");
  const [wrong, setWrong] = useState(false);
  const run = useRun(
    SITE_PAGES.length,
    () => {
      siteStore.set((site) => ({ ...site, address, readAt: "just now", done: [], gone: false }));
      leave();
    },
    450,
  );
  const send = () => {
    const read = readAddress(typed);
    setWrong(!read);
    if (!read) {
      box.current?.focus();
      return;
    }
    setAddress(read);
    run.start();
  };
  if (run.running)
    return (
      <RunLine
        text={`Reading page ${run.step + 1} of ${SITE_PAGES.length}: ${SITE_PAGES[run.step] ?? ""}`}
        detail={address}
        onStop={run.stop}
      />
    );
  return (
    <form
      className="sts"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <label htmlFor="site-address">Your website address</label>
      <div className="ask">
        <input
          id="site-address"
          ref={box}
          type="url"
          autoComplete="url"
          placeholder="yourname.example"
          value={typed}
          aria-invalid={wrong}
          aria-describedby="site-address-help"
          onChange={(event) => {
            setTyped(event.target.value);
            setWrong(false);
          }}
        />
        <Button look="primary" type="submit">
          Read my website
        </Button>
      </div>
      <p className="fn" id="site-address-help" role="status">
        {wrong
          ? "This does not look like an address. It needs a dot, like yourname.example."
          : "We only read what everybody can see."}
      </p>
    </form>
  );
}
