import type { Draft, DraftLine, Proof } from "./types";

export const line = (text: string, proofId = ""): DraftLine => ({ text, proofId });

export const proof = (id: string, title: string, quote: string, source: string): Proof => ({
  id,
  title,
  quote,
  source,
});

interface Address {
  to: string;
  role: string;
  email: string;
  state: "Verified" | "Published" | "Not public";
  note?: string;
}

const NOTES = {
  Verified: "A mail check says this address works",
  Published: "Listed on their website",
  "Not public": "No email is public. We copy the text and open their form",
};

/** The top of a message: who it goes to and how sure we are of the address. */
export const address = ({ to, role, email, state, note }: Address) => ({
  to,
  role,
  email,
  emailState: state,
  emailNote: note ?? NOTES[state],
  greeting: `Hi ${to.split(" ")[0]},`,
});

export type DraftBook = Record<string, Draft>;
