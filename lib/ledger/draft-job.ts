import { address, line, proof } from "./draft-parts";
import type { DraftBook } from "./draft-parts";

const TESTS = proof(
  "Y1",
  "Your proof",
  "Two rounds of tests with 12 patients.",
  "Your resume, page 1",
);
const TEAM = proof(
  "Y2",
  "Your project",
  "Redesigned a clinic booking app in a team of three.",
  "Your resume, page 1",
);

/** One note for each job in the first board column, by company name. */
export const JOB_DRAFTS: DraftBook = {
  "Clover Studio": {
    ...address({
      to: "Clover Studio",
      role: "Brand and web intern, Lahore",
      email: "",
      state: "Not public",
      note: "No name in the post. We copy the note and open their form",
    }),
    greeting: "Hello Clover Studio team,",
    subject: "Brand and web intern, from Lahore",
    groups: [
      {
        title: "What the job asks",
        proofs: [
          proof(
            "J1",
            "The work",
            "You will turn a brand into a small website, twice a month.",
            "Job post, 20 Dec",
          ),
          proof(
            "J2",
            "The hours",
            "Three afternoons a week in our Lahore studio.",
            "Job post, 20 Dec",
          ),
        ],
      },
      { title: "What you have done", proofs: [TEAM, TESTS] },
    ],
    body: [
      line("You need somebody who can turn a brand into a small website, twice a month.", "J1"),
      line(
        "I have not made a brand from nothing yet, and I would like to learn that from you.",
        "J1",
      ),
      line(
        "What I can bring today is the website part. I drew every screen of a clinic booking app in a team of three.",
        "Y2",
      ),
      line("I live in Lahore, so three afternoons in your studio work for me.", "J2"),
      line("May I come by for ten minutes before Wednesday and show you the screens?"),
    ],
    short: [
      line("You need somebody who can turn a brand into a small website.", "J1"),
      line("I drew every screen of a clinic booking app, and I live in Lahore.", "Y2"),
      line("May I come by for ten minutes and show you?"),
    ],
    leftOut: {
      text: "You have no brand work in your resume.",
      reason: "We say it openly in one line. They would ask anyway.",
    },
  },
  "Lantern Books": {
    ...address({
      to: "Noor Aziz",
      role: "App Lead, Lantern Books",
      email: "noor@lanternbooks.example",
      state: "Verified",
    }),
    subject: "App design intern, from one of your readers",
    groups: [
      {
        title: "What the job asks",
        proofs: [
          proof("J1", "Who they want", "Best if you already read with us.", "Job post, 22 Dec"),
          proof(
            "J2",
            "The work",
            "You will make it easier to come back to a book.",
            "Job post, 22 Dec",
          ),
        ],
      },
      {
        title: "What you have done",
        proofs: [
          proof(
            "Y3",
            "You use it",
            "Reads on the Lantern app most evenings.",
            "You told us, 27 Dec",
          ),
          TESTS,
        ],
      },
    ],
    body: [
      line("I read on your app most evenings, so your post felt like it was written for me.", "Y3"),
      line(
        "You want to make it easier to come back to a book. I often lose my page when I change phones.",
        "J2",
      ),
      line(
        "I know how to find out if others do too. For a clinic app I ran two rounds of tests with 12 people.",
        "Y1",
      ),
      line("Six of them missed the first date picker, and the second version fixed it.", "Y1"),
      line("Could I show you three small ideas for coming back to a book?"),
    ],
    short: [
      line("I read on your app most evenings, and I often lose my page.", "Y3"),
      line("I have tested an app with 12 people and fixed what they missed.", "Y1"),
      line("Could I show you three ideas for coming back to a book?"),
    ],
    leftOut: {
      text: "Lantern has two bad reviews about its prices.",
      reason: "Left out. It is not part of the job.",
    },
  },
  "Pinegrove Schools": {
    ...address({
      to: "Pinegrove Schools",
      role: "Design intern",
      email: "",
      state: "Not public",
      note: "No name in the post. We copy the note and open their form",
    }),
    greeting: "Hello Pinegrove team,",
    subject: "Design intern, a school project with real users",
    groups: [
      {
        title: "What the job asks",
        proofs: [
          proof(
            "J1",
            "The work",
            "Design a timetable page with pupils and teachers.",
            "Job post, 23 Dec",
          ),
          proof(
            "J2",
            "What to send",
            "Tell us about work that real people used.",
            "Job post, 23 Dec",
          ),
        ],
      },
      { title: "What you have done", proofs: [TEAM, TESTS] },
    ],
    body: [
      line("You want a timetable page that pupils and teachers help to design.", "J1"),
      line(
        "I worked that way last spring. Our team of three made a booking app, and patients tried it twice.",
        "Y2",
      ),
      line(
        "You ask about work that real people used. Twelve patients did, and half of them missed our first date picker.",
        "Y1",
      ),
      line(
        "A timetable is also a page full of dates, so I would start by watching five pupils read the old one.",
        "J1",
      ),
      line("Would you like to see what we changed after each test?"),
    ],
    short: [
      line("You want a timetable page that pupils and teachers help to design.", "J1"),
      line("I tested a booking app with 12 patients and changed it after each round.", "Y1"),
      line("Would you like to see what we changed?"),
    ],
    leftOut: {
      text: "They also ask for a portfolio link.",
      reason: "Left out until you add one. Then we put it in.",
    },
  },
};
