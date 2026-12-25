import { INFO } from "./data";
import { address, line, proof } from "./draft-parts";
import { HANA_INTRODUCTION, NORA_QUOTE } from "./own-drafts";
import type { Draft, PipelineKey } from "./types";

export interface Letter {
  id: string;
  /** The company or person, as named in the list or on the board. */
  about: string;
  draft: Draft;
}

const OFFER = {
  ...address({
    to: "Iris Holt",
    role: "Design Lead, Beacon Maps",
    email: "iris@beaconmaps.example",
    state: "Verified",
    note: "Iris sent you the offer from it",
  }),
  groups: [
    {
      title: "What Iris wrote",
      proofs: [
        proof(
          "B1",
          "The offer",
          "Junior designer, three months, remote, from 1 June.",
          "Offer, 3 Jan",
        ),
        proof("B2", "Why you", "Your test notes were better than most portfolios.", "Offer, 3 Jan"),
        proof(
          "B3",
          "When they need to know",
          "Please tell us by Friday 8 January.",
          "Offer, 3 Jan",
        ),
      ],
    },
  ],
};

const HANA = {
  ...address({
    to: "Hana Yousaf",
    role: "Founder, Coolroof",
    email: "hana@coolroof.example",
    state: "Verified",
    note: "Hana wrote to you from it",
  }),
};

const FIND: Letter[] = [
  {
    id: "reminder-larkspur-hotels",
    about: "Larkspur Hotels",
    draft: {
      ...address({
        to: "Tomas Berg",
        role: "Head of Support, Larkspur Hotels",
        email: "tomas@larkspur.example",
        state: "Published",
      }),
      subject: "Re: 4,000 questions a week",
      groups: [
        {
          title: "What Larkspur says",
          proofs: [
            proof(
              "L1",
              "A busy assistant",
              "Our assistant answers 4,000 questions a week.",
              "News page, 12 Dec",
            ),
            proof(
              "L2",
              "Your first email",
              "Sent on 26 December. No answer for 9 days.",
              "Your sent emails",
            ),
          ],
        },
        {
          title: "What you say",
          proofs: [
            proof(
              "F1",
              "Your product",
              "See every step an agent took, then fix it in minutes.",
              "Your home page",
            ),
          ],
        },
      ],
      body: [
        line(
          "I wrote to you between the holidays, which was a poor moment. Here is the short version.",
          "L2",
        ),
        line(
          "Your assistant answers 4,000 questions a week. Fernlight shows the ones it got wrong, and the step where it happened.",
          "L1",
        ),
        line(
          "Hotels usually start with one question that guests ask a lot, such as late check out.",
          "F1",
        ),
        line(
          "Shall I replay ten of those and send you what I find? If this is not for you, a no is fine and I will not write again.",
        ),
      ],
      short: [
        line("Your assistant answers 4,000 questions a week.", "L1"),
        line("Shall I replay ten of them and show you which went wrong?", "F1"),
      ],
      leftOut: {
        text: "Tomas opened your first email twice.",
        reason: "Left out. Nobody likes to hear that.",
      },
    },
  },
  {
    id: "thanks-saltbox-retail",
    about: "Saltbox Retail",
    draft: {
      ...address({
        to: "Nora Fields",
        role: "Head of Support, Saltbox Retail",
        email: "nora@saltbox.example",
        state: "Verified",
        note: "Nora answered you from it",
      }),
      subject: "Welcome, and where to start",
      groups: [
        {
          title: "What you agreed",
          proofs: [
            proof("N1", "Said yes", "Two agents, from this week.", "Call, 1 Jan"),
            proof("F1", "Start guide", "One page, four steps, about 20 minutes.", "Your help page"),
          ],
        },
      ],
      body: [
        line(
          "Thank you for starting with two agents. You are our first customer, and I will not forget it.",
          "N1",
        ),
        line(
          "The start guide is one page and takes about 20 minutes. Write to me if any step is unclear.",
          "F1",
        ),
      ],
      short: [
        line("Thank you for starting with two agents.", "N1"),
        line("The start guide is one page and takes about 20 minutes.", "F1"),
      ],
      leftOut: {
        text: "The price for more agents.",
        reason: "Left out. Nora just said yes, this is not the day to sell.",
      },
    },
  },
  { id: NORA_QUOTE.id, about: NORA_QUOTE.about, draft: NORA_QUOTE.draft },
  { id: "first-larkspur-hotels", about: "Larkspur Hotels", draft: INFO.find.draft },
  {
    id: "first-harbor-health",
    about: "Harbor Health",
    draft: {
      ...address({
        to: "Priya Raman",
        role: "Head of Support, Harbor Health",
        email: "priya@harborhealth.example",
        state: "Verified",
      }),
      subject: "Checking AI answers by hand",
      groups: [
        {
          title: "What Harbor says",
          proofs: [
            proof(
              "H1",
              "Hiring a checker",
              "You will read AI answers each day and mark the wrong ones.",
              "Job post, 18 Dec",
            ),
            proof(
              "H2",
              "Already uses AI",
              "Our assistant now helps patients book visits.",
              "News page, 6 Oct",
            ),
          ],
        },
        {
          title: "What you say",
          proofs: [
            proof(
              "F1",
              "Your product",
              "See every step an agent took, then fix it in minutes.",
              "Your home page",
            ),
          ],
        },
      ],
      body: [
        line(
          "Your job post says the new person will read AI answers each day and mark the wrong ones.",
          "H1",
        ),
        line(
          "Your assistant has helped patients book visits since October, so that is a lot of reading.",
          "H2",
        ),
        line("Fernlight replays each answer step by step, so that takes minutes.", "F1"),
        line("Would you like to see it on ten of your own?"),
      ],
      short: [
        line("You are hiring somebody to read AI answers by hand.", "H1"),
        line("Fernlight replays each one, so that takes minutes.", "F1"),
        line("Would you like to see it on ten of your own?"),
      ],
      leftOut: {
        text: "Harbor Health has 38 clinics.",
        reason: "Left out. Priya knows that already.",
      },
    },
  },
];

const JOB: Letter[] = [
  {
    id: "reminder-marlow-energy",
    about: "Marlow Energy",
    draft: {
      ...address({
        to: "Ivy Chen",
        role: "Design Manager, Marlow Energy",
        email: "ivy@marlow.example",
        state: "Verified",
      }),
      subject: "Re: Product design intern",
      groups: [
        {
          title: "What the job asks",
          proofs: [
            proof(
              "J1",
              "Open to students",
              "Students are welcome. You can work from anywhere.",
              "Job post, 19 Dec",
            ),
            proof(
              "J2",
              "Your first note",
              "Sent on 28 December. No answer for 7 days.",
              "Your sent notes",
            ),
          ],
        },
        {
          title: "What you have done",
          proofs: [
            proof(
              "Y1",
              "Your proof",
              "Two rounds of tests with 12 patients.",
              "Your resume, page 1",
            ),
          ],
        },
      ],
      body: [
        line(
          "I sent you a note on 28 December about the product design internship. It may have got lost in the holidays.",
          "J2",
        ),
        line("I am a student and can work remotely, as your post asks.", "J1"),
        line(
          "The one thing I would like you to see: I tested a booking app with 12 patients, and changed it when six of them got stuck.",
          "Y1",
        ),
        line("Is the place still open?"),
      ],
      short: [
        line("I sent you a note on 28 December about the internship.", "J2"),
        line("Is the place still open?"),
      ],
      leftOut: {
        text: "They ask for a portfolio link.",
        reason: "Left out until you add one. Then we put it in.",
      },
    },
  },
  {
    id: "offer-yes",
    about: "Beacon Maps",
    draft: {
      ...OFFER,
      subject: "Yes, and thank you",
      body: [
        line("Yes. I would love to join Beacon Maps as a junior designer from 1 June.", "B1"),
        line("Thank you for what you wrote about my test notes.", "B2"),
        line("Please send me what I need to sign, and tell me who I should say hello to first."),
      ],
      short: [
        line("Yes. I would love to join you from 1 June.", "B1"),
        line("Please send me what I need to sign."),
      ],
      leftOut: {
        text: "You still talk to Saffron Health and Quayside Tools.",
        reason: "Left out. Tell them no first, or ask Iris for more time.",
      },
    },
  },
  {
    id: "offer-question",
    about: "Beacon Maps",
    draft: {
      ...OFFER,
      subject: "One question before Friday",
      body: [
        line("Thank you for the offer. You will have my answer by Friday.", "B3"),
        line(
          "One thing is not in it yet: which part of the app would I work on in the three months?",
          "B1",
        ),
        line("I would like to know this before I answer."),
      ],
      short: [
        line("Thank you for the offer. You will have my answer by Friday.", "B3"),
        line("Which part of the app would I work on?", "B1"),
      ],
      leftOut: {
        text: "The pay is PKR 90,000 a month.",
        reason: "Left out. You said that is enough for you.",
      },
    },
  },
  {
    id: "offer-week",
    about: "Beacon Maps",
    draft: {
      ...OFFER,
      subject: "Could I answer a week later?",
      groups: [
        ...OFFER.groups,
        {
          title: "What is in your week",
          proofs: [
            proof(
              "C1",
              "One more interview",
              "Interview, Thursday 7 January, 14:00.",
              "Your calendar",
            ),
          ],
        },
      ],
      body: [
        line("Thank you for the offer, and for what you wrote about my test notes.", "B2"),
        line(
          "I have one more interview on Thursday, and I would like to have it before I answer.",
          "C1",
        ),
        line("Could I give you my answer on Friday 15 January instead of this Friday?", "B3"),
      ],
      short: [
        line("Thank you for the offer. I have one more interview on Thursday.", "C1"),
        line("Could I tell you on Friday 15 January?", "B3"),
      ],
      leftOut: {
        text: "The other team is Saffron Health.",
        reason: "Left out. Iris does not need the name.",
      },
    },
  },
  { id: "first-quayside-tools", about: "Quayside Tools", draft: INFO.job.draft },
];

const MEET: Letter[] = [
  {
    id: "notes-hana-yousaf",
    about: "Hana Yousaf",
    draft: {
      ...HANA,
      subject: "The pipeline notes I promised",
      groups: [
        {
          title: "What you promised",
          proofs: [
            proof(
              "H1",
              "In your call",
              "I will send you my pipeline notes tomorrow.",
              "Your call, 30 Dec",
            ),
            proof(
              "H2",
              "What Hana needs",
              "We lose one sensor in ten to the heat.",
              "Your call, 30 Dec",
            ),
          ],
        },
      ],
      body: [
        line(
          "I promised you my pipeline notes on 30 December, and I am five days late. Sorry about that.",
          "H1",
        ),
        line(
          "They are here: notes.example/nadia-pipeline. Page two is about sensors that fail in the heat, because you lose one in ten.",
          "H2",
        ),
        line("If anything is unclear, call me. I would rather explain it than have you guess."),
      ],
      short: [
        line(
          "Here are the notes I promised: notes.example/nadia-pipeline. Sorry for the wait.",
          "H1",
        ),
        line("Page two is about sensors that fail in the heat.", "H2"),
      ],
      leftOut: {
        text: "You were busy with a deadline at work.",
        reason: "Left out. One honest sorry is enough.",
      },
    },
  },
  {
    id: "thanks-hana-yousaf",
    about: "Hana Yousaf",
    draft: {
      ...HANA,
      subject: "Thank you for Mei",
      groups: [
        {
          title: "What Hana said",
          proofs: [
            proof(
              "H1",
              "In your call",
              "Talk to Mei. They need exactly this.",
              "Your call, 30 Dec",
            ),
          ],
        },
      ],
      body: [
        line(
          "Thank you for telling me about Mei. You were right, they need exactly what I have done twice.",
          "H1",
        ),
        line(
          "I will tell you how it goes. And if you need a second pair of eyes on your sensors, you know where I am.",
        ),
      ],
      short: [line("Thank you for telling me about Mei. I will tell you how it goes.", "H1")],
      leftOut: {
        text: "Hana hires a data person in spring.",
        reason: "Left out. A thank you should ask for nothing.",
      },
    },
  },
  { id: HANA_INTRODUCTION.id, about: HANA_INTRODUCTION.about, draft: HANA_INTRODUCTION.draft },
  { id: "first-ines-calder", about: "Ines Calder", draft: INFO.meet.draft },
  {
    id: "first-daniel-osei",
    about: "Daniel Osei",
    draft: {
      ...address({
        to: "Daniel Osei",
        role: "Founder, Brightgrid",
        email: "daniel@brightgrid.example",
        state: "Published",
      }),
      subject: "The pipeline you rebuilt",
      groups: [
        {
          title: "What Daniel said",
          proofs: [
            proof("P1", "The same problem", "We rebuilt our data pipeline twice.", "Blog, 3 Nov"),
            proof("P2", "Open to talk", "Ask me anything about it. I mean that.", "Blog, 3 Nov"),
          ],
        },
        {
          title: "About you",
          proofs: [
            proof(
              "Y1",
              "What you share",
              "Data engineer. Five years with sensor data.",
              "You told us",
            ),
          ],
        },
      ],
      body: [
        line("In your blog you say you rebuilt your data pipeline twice.", "P1"),
        line("I am doing the same now, for sensors in soil.", "Y1"),
        line("You also wrote that people can ask you anything about it.", "P2"),
        line("Could I ask you three questions?"),
      ],
      short: [
        line("You rebuilt your data pipeline twice, and I am doing it now.", "P1"),
        line("Could I ask you three questions?"),
      ],
      leftOut: {
        text: "Brightgrid lost a customer in the autumn.",
        reason: "Left out. It is not why you write.",
      },
    },
  },
];

const MARKET = {
  title: "What the market shows",
  proofs: [
    proof(
      "M1",
      "How they charge",
      "9 of 14 companies now charge clinics for each patient.",
      "Our count, with 14 links",
    ),
  ],
};

const MAP: Letter[] = [
  {
    id: "reminder-dr-lin-wei",
    about: "Dr Lin Wei",
    draft: {
      ...address({
        to: "Dr Lin Wei",
        role: "Runs a small clinic",
        email: "lin.wei@smallclinic.example",
        state: "Published",
        note: "Listed on the clinic website",
      }),
      greeting: "Hello Dr Lin Wei,",
      subject: "Re: Would you pay per patient?",
      groups: [MARKET],
      body: [
        line("I know your days are full, so this is the only reminder I send."),
        line(
          "Nine of the 14 companies I follow now charge clinics for each patient they watch.",
          "M1",
        ),
        line(
          "You run a clinic, so your view is worth more than their price pages. Would you pay that way? One word is enough.",
        ),
      ],
      short: [line("One word is enough: would your clinic pay for each patient?", "M1")],
      leftOut: {
        text: "Your first question went out in the morning.",
        reason: "Left out. We send this one at 18:00, when doctors answer.",
      },
    },
  },
  {
    id: "reminder-paulo-reis",
    about: "Paulo Reis",
    draft: {
      ...address({
        to: "Paulo Reis",
        role: "Invests in health tech",
        email: "paulo@reisventures.example",
        state: "Verified",
      }),
      subject: "Re: Which part is too full?",
      groups: [MARKET],
      body: [
        line("One reminder, then I leave you in peace."),
        line(
          "I mapped 41 new health companies, and 14 of them do the same thing: watch patients between visits.",
          "M1",
        ),
        line(
          "You see far more of them than I do. Which part of the map is too full to start in today?",
        ),
      ],
      short: [line("Which part of health tech is too full to start in today?", "M1")],
      leftOut: {
        text: "Paulo put money into two of them.",
        reason: "Left out. It could sound like a trap.",
      },
    },
  },
  { id: "first-clearwell-clinics", about: "Farah Nadeem", draft: INFO.map.draft },
];

export const LETTERS: Record<PipelineKey, Letter[]> = {
  find: FIND,
  job: JOB,
  meet: MEET,
  map: MAP,
};
