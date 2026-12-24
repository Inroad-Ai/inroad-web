"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import Link from "next/link";

import { emailProblem } from "@/lib/ledger/setup-checks";
import { EXAMPLE_ACCOUNT, patchSetup } from "@/lib/ledger/setup-store";
import type { PipelineKey } from "@/lib/ledger/types";

import { Button } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Notice } from "../../ui/Notice";

import { KeptRequest } from "./KeptRequest";

const GOOGLE_WAIT = 1200;

interface SignInFormProps {
  pipeline: PipelineKey;
  text: string;
  state: string;
  offline: boolean;
  onSignedIn: (email: string) => void;
  onLinkSent: () => void;
  onChangeText: () => void;
}

export function SignInForm(props: SignInFormProps) {
  const { pipeline, text, state, offline, onSignedIn, onLinkSent, onChangeText } = props;
  const [email, setEmail] = useState(
    state === "bad" ? "sara@fernlight" : state === "offline" ? EXAMPLE_ACCOUNT.find : "",
  );
  const [problem, setProblem] = useState(state === "bad" ? emailProblem("sara@fernlight") : "");
  const [google, setGoogle] = useState<"" | "open" | "closed">(state === "google" ? "closed" : "");
  const timer = useRef(0);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const openGoogle = () => {
    setGoogle("open");
    timer.current = window.setTimeout(() => onSignedIn(EXAMPLE_ACCOUNT[pipeline]), GOOGLE_WAIT);
  };
  const closeGoogle = () => {
    window.clearTimeout(timer.current);
    setGoogle("closed");
  };
  const sendLink = (event: FormEvent) => {
    event.preventDefault();
    const found = emailProblem(email);
    setProblem(found);
    if (found) {
      field.current?.focus();
      return;
    }
    patchSetup({ linkTo: email.trim(), linkAt: Date.now() });
    onLinkSent();
  };

  return (
    <form noValidate onSubmit={sendLink}>
      <h1>{text ? "One step, then your results" : "Start free"}</h1>
      <p className="ld">
        {text ? "Sign in so we can save what we find." : "No card. No password to remember."}
      </p>
      <KeptRequest text={text} lead="We start with:">
        <button type="button" className="lk" onClick={onChangeText}>
          Change
        </button>
      </KeptRequest>
      {offline ? (
        <Notice tone="am" icon="wifi" title="You are offline">
          We keep what you typed and go on when you are back.
        </Notice>
      ) : null}
      {google === "closed" ? (
        <Notice tone="am" icon="info" title="Google sign in was closed">
          Nothing was shared. Try again, or use your email.
        </Notice>
      ) : null}
      {google === "open" ? (
        <div className="gwait" role="status">
          <Icon name="google" size={16} />
          <span>Signing in as {EXAMPLE_ACCOUNT[pipeline]}</span>
          <button type="button" className="lk" onClick={closeGoogle}>
            Cancel
          </button>
        </div>
      ) : (
        <Button wide icon="google" disabled={offline} onClick={openGoogle}>
          Continue with Google
        </Button>
      )}
      <div className="or">
        <span>or</span>
      </div>
      <label htmlFor="start-email">Email</label>
      <input
        id="start-email"
        ref={field}
        className={`in ${problem ? "er" : ""}`}
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? "start-email-problem" : undefined}
        onChange={(event) => {
          setEmail(event.target.value);
          if (problem) setProblem(emailProblem(event.target.value));
        }}
      />
      {problem ? (
        <p className="ere" id="start-email-problem" role="alert">
          <Icon name="alert" size={15} />
          {problem}
        </p>
      ) : null}
      <Button look="primary" wide icon="mail" type="submit" disabled={offline || google === "open"}>
        Email me a sign-in link
      </Button>
      <p className="fn">
        New or already have an account? It is the same button. By going on you agree to the{" "}
        <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy policy</Link>.
      </p>
    </form>
  );
}
