"use client";

import { patchSetup } from "@/lib/ledger/setup-store";
import { showToast } from "@/lib/ledger/ui-store";

import { Button } from "../../ui/Button";
import { useNow } from "../use-now";

import { KeptRequest } from "./KeptRequest";

const AGAIN_AFTER = 20;

interface LinkSentProps {
  email: string;
  sentAt: number;
  text: string;
  onOpen: () => void;
  onOther: () => void;
}

export function LinkSent({ email, sentAt, text, onOpen, onOther }: LinkSentProps) {
  const now = useNow(true, 1000);
  const wait = now ? Math.min(AGAIN_AFTER, Math.ceil(AGAIN_AFTER - (now - sentAt) / 1000)) : 0;
  const sendAgain = () => {
    patchSetup({ linkTo: email, linkAt: Date.now() });
    showToast(`Sent again to ${email}`);
  };
  return (
    <>
      <h1>Check your email</h1>
      <p className="ld">
        We sent a sign-in link to <b>{email}</b>. It works for 24 hours.
      </p>
      <KeptRequest text={text} lead="Your request is kept:" />
      <Button look="primary" wide icon="mail" onClick={onOpen}>
        Open the link from the email
      </Button>
      <p className="fn">
        This is a preview, so no email arrives. The button does what the link does.
      </p>
      <div className="rw">
        <Button look="quiet" disabled={wait > 0} onClick={sendAgain}>
          {wait > 0 ? `Send again in ${wait} seconds` : "Send the link again"}
        </Button>
        <Button look="quiet" onClick={onOther}>
          Use another email
        </Button>
      </div>
      <p className="fn">You can open the link on your phone or here. Both work.</p>
    </>
  );
}
