import type { NewMessage } from "./own-work";
import type { Draft, DraftLine } from "./types";

const line = (text: string, proofId = ""): DraftLine => ({ text, proofId });

const draft = (parts: Omit<Draft, "short"> & { short?: DraftLine[] }): Draft => ({
  ...parts,
  short: parts.short ?? parts.body.slice(0, 2),
});

export const NORA_QUOTE: NewMessage = {
  id: "saltbox-quote",
  about: "Saltbox Retail",
  why: "May we use one sentence on your website?",
  draft: draft({
    to: "Nora Fields",
    role: "Head of Support, Saltbox Retail",
    email: "nora@saltbox.example",
    emailState: "Verified",
    emailNote: "Nora answered you from it",
    subject: "One sentence of yours",
    greeting: "Hi Nora,",
    groups: [
      {
        title: "What Nora said",
        proofs: [
          {
            id: "N1",
            title: "In your call",
            quote: "You had read our refund page. Nobody else did.",
            source: "Call, 30 Dec",
          },
        ],
      },
      {
        title: "Why it helps",
        proofs: [
          {
            id: "F1",
            title: "Your website",
            quote: "No customer is named on your home page yet.",
            source: "Your home page",
          },
        ],
      },
    ],
    body: [
      line("In our call you said: you had read our refund page, nobody else did.", "N1"),
      line("May I put that one sentence on our website, with your name?", "F1"),
      line("You can change a word, or say no. Both are fine."),
    ],
    leftOut: {
      text: "What Saltbox pays each month.",
      reason: "Left out. It is between you and Nora.",
    },
  }),
};

export const HANA_INTRODUCTION: NewMessage = {
  id: "hana-introduction",
  about: "Hana Yousaf",
  why: "Could you introduce me to Mei?",
  draft: draft({
    to: "Hana Yousaf",
    role: "Founder, Coolroof",
    email: "hana@coolroof.example",
    emailState: "Verified",
    emailNote: "Hana wrote to you from it",
    subject: "Would you introduce me to Mei?",
    greeting: "Hi Hana,",
    groups: [
      {
        title: "What Hana said",
        proofs: [
          {
            id: "H1",
            title: "Offered it",
            quote: "Talk to Mei. They need exactly this.",
            source: "Your call, 30 Dec",
          },
        ],
      },
      {
        title: "Why Mei",
        proofs: [
          {
            id: "P1",
            title: "A question you can answer",
            quote: "We are about to hire our first data person and do not know what to ask.",
            source: "Podcast, 2 Dec",
          },
        ],
      },
    ],
    body: [
      line("On our call you said I should talk to Mei.", "H1"),
      line("Mei is hiring a first data person, and I have hired two.", "P1"),
      line("Would you write one line to both of us? I can send you the words."),
    ],
    leftOut: {
      text: "You still owe Hana your pipeline notes.",
      reason: "Left out. Send the notes first, then ask.",
    },
  }),
};

export const LIN_WEI_RISK: NewMessage = {
  id: "lin-wei-risk",
  about: "Dr Lin Wei",
  why: "What could go wrong with paying per patient?",
  draft: draft({
    to: "Dr Lin Wei",
    role: "Runs a small clinic",
    email: "lin.wei@smallclinic.example",
    emailState: "Published",
    emailNote: "Listed on the clinic website",
    subject: "What could go wrong?",
    greeting: "Hello Dr Lin Wei,",
    groups: [
      {
        title: "What the market shows",
        proofs: [
          {
            id: "M1",
            title: "How they charge",
            quote: "9 of 14 companies now charge clinics for each patient.",
            source: "Our count, with 14 links",
          },
        ],
      },
      {
        title: "About you",
        proofs: [
          {
            id: "Y1",
            title: "Why you ask",
            quote: "Your brief has no answer yet for what could go wrong.",
            source: "Your brief",
          },
        ],
      },
    ],
    body: [
      line("Nine of the 14 companies I counted now charge clinics for each patient.", "M1"),
      line("Everybody tells me why that is good. Nobody has told me what could go wrong.", "Y1"),
      line("From your side of the desk, what would worry you?"),
    ],
    leftOut: {
      text: "Your last question had no answer for 4 days.",
      reason: "Left out. It sounds like a complaint.",
    },
  }),
};
