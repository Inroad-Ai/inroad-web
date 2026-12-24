import { address, line, proof } from "./draft-parts";
import type { DraftBook } from "./draft-parts";

const WORK = proof(
  "Y1",
  "What you bring",
  "Data engineer. Five years with sensor data.",
  "You told us",
);

/** One message for each person in the first board column, by name. */
export const MEET_DRAFTS: DraftBook = {
  "Amara Obi": {
    ...address({
      to: "Amara Obi",
      role: "Founder, Clean Cook",
      email: "",
      state: "Not public",
      note: "No email is public. We copy the text and open the form on cleancook.example",
    }),
    subject: "The sensors in your cookers",
    groups: [
      {
        title: "What Amara said",
        proofs: [
          proof(
            "P1",
            "A question you can answer",
            "Our heat sensors stop after three weeks. Who has seen this before?",
            "Post, 28 Dec",
          ),
          proof("P2", "Open to talk", "Send me a note. I answer on Sundays.", "Their website"),
        ],
      },
      { title: "About you", proofs: [WORK] },
    ],
    body: [
      line(
        "You asked who has seen heat sensors stop after three weeks. I have, more than once.",
        "P1",
      ),
      line("I am a data engineer and have worked with sensors for five years.", "Y1"),
      line(
        "Twice the sensor was fine and the cable was not. The numbers drift for two days before it stops, and you can see it coming.",
        "Y1",
      ),
      line(
        "If you send me one week of readings, I will tell you what I see. It costs you nothing.",
        "P1",
      ),
      line("Would that help for your Sunday mail?", "P2"),
    ],
    short: [
      line("You asked who has seen heat sensors stop after three weeks. I have.", "P1"),
      line("Often it is the cable, and you can see it coming in the numbers.", "Y1"),
      line("Would you send me one week of readings to look at?"),
    ],
    leftOut: {
      text: "Clean Cook has asked for a grant.",
      reason: "Left out. Money is not why you write.",
    },
  },
  "Sofia Marin": {
    ...address({
      to: "Sofia Marin",
      role: "Founder, Rootwork",
      email: "",
      state: "Not public",
      note: "Sofia is on LinkedIn. We copy the text and open the profile",
    }),
    subject: "We sat in the same lecture hall",
    groups: [
      {
        title: "What Sofia said",
        proofs: [
          proof(
            "P1",
            "The same university",
            "Studied in Karachi, class of 2016.",
            "LinkedIn profile",
          ),
          proof(
            "P2",
            "How Rootwork began",
            "I left a safe job because of one field that would not grow.",
            "Alumni page, May",
          ),
        ],
      },
      { title: "About you", proofs: [WORK] },
    ],
    body: [
      line("We studied at the same university in Karachi, two years apart.", "P1"),
      line(
        "On the alumni page you wrote that one field that would not grow made you leave a safe job.",
        "P2",
      ),
      line(
        "I am standing at that same door. I have five years of sensor data behind me and want to work on climate next.",
        "Y1",
      ),
      line(
        "I am not looking for a job from you, only for how it felt in the first six months.",
        "P2",
      ),
      line("Could we talk for twenty minutes, any evening that suits you?"),
    ],
    short: [
      line("We studied at the same university in Karachi, two years apart.", "P1"),
      line("I also want to leave a safe job and work on climate.", "Y1"),
      line("Could I ask you how the first six months felt?"),
    ],
    leftOut: {
      text: "Rootwork has two open jobs.",
      reason: "Left out. You want to learn, not to apply.",
    },
  },
};
