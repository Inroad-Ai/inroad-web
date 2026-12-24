import { address, line, proof } from "./draft-parts";
import type { DraftBook } from "./draft-parts";

const WHY = proof(
  "Y1",
  "Why you ask",
  "Works in marketing. Wants to know what is growing.",
  "You told us",
);

/** One question for each person in the first board column, by name. */
export const MAP_DRAFTS: DraftBook = {
  "Vera Lund": {
    ...address({
      to: "Vera Lund",
      role: "Head of Sales, Hearth Care",
      email: "vera@hearthcare.example",
      state: "Verified",
    }),
    subject: "What does a new clinic cost you?",
    groups: [
      {
        title: "What the market shows",
        proofs: [
          proof(
            "M1",
            "Fast from the start",
            "Forty clinics in our first six months.",
            "Hearth Care news, 3 Jan",
          ),
          proof(
            "M2",
            "What others do",
            "9 of 14 companies now charge clinics for each patient.",
            "Our count, with 14 links",
          ),
        ],
      },
      { title: "About you", proofs: [WHY] },
    ],
    body: [
      line("You wrote on Sunday that Hearth Care won 40 clinics in its first six months.", "M1"),
      line(
        "I count new health companies for my work in marketing, and that is the fastest start on my list.",
        "Y1",
      ),
      line(
        "Nine of the 14 companies I follow now charge clinics for each patient, so the first months bring in little.",
        "M2",
      ),
      line("That makes me wonder who pays for the start: you, or the clinic.", "M2"),
      line(
        "Roughly what does it cost you to win one new clinic? A range is fine, and I will not share it with your name.",
      ),
    ],
    short: [
      line("Hearth Care won 40 clinics in its first six months.", "M1"),
      line("That is the fastest start on my list, and I want to understand it.", "Y1"),
      line("Roughly what does it cost you to win one new clinic?"),
    ],
    leftOut: {
      text: "Hearth Care has only 22 people.",
      reason: "Left out. It could sound like a doubt.",
    },
  },
  "Sam Okoro": {
    ...address({
      to: "Sam Okoro",
      role: "Lead Nurse, Beacon Heart",
      email: "sam@beaconheart.example",
      state: "Published",
    }),
    subject: "Do nurses like it?",
    groups: [
      {
        title: "What the market shows",
        proofs: [
          proof(
            "M1",
            "A new way to pay",
            "You pay only when a nurse steps in.",
            "Beacon Heart pricing page",
          ),
          proof(
            "M2",
            "Nurses at the centre",
            "Our nurses watch 60 patients each night.",
            "Careers page",
          ),
        ],
      },
      { title: "About you", proofs: [WHY] },
    ],
    body: [
      line(
        "On your pricing page a clinic pays only when a nurse steps in. Nobody else on my list does that.",
        "M1",
      ),
      line(
        "It means your nurses decide what gets paid, and each one watches 60 patients a night.",
        "M2",
      ),
      line("I work in marketing and write a short brief about where health tech is going.", "Y1"),
      line("Every company tells me what clinics think. I have not heard one nurse yet.", "Y1"),
      line("What do your nurses like about working this way, and what do they not like?"),
    ],
    short: [
      line("At Beacon Heart a clinic pays only when a nurse steps in.", "M1"),
      line("I hear what clinics think about that, but never what nurses think.", "Y1"),
      line("Do your nurses like working this way?"),
    ],
    leftOut: {
      text: "Beacon Heart is looking for night nurses.",
      reason: "Left out. It could sound like you found a problem.",
    },
  },
};
