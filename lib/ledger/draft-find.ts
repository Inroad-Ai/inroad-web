import { address, line, proof } from "./draft-parts";
import type { DraftBook } from "./draft-parts";

const PRODUCT = proof(
  "F1",
  "Your product",
  "See every step an agent took, then fix it in minutes.",
  "Your home page",
);
const TOOLS = proof(
  "F2",
  "Your tools",
  "Works with Zendesk and Intercom.",
  "Your integrations page",
);
const PRICE = proof("F2", "Your price", "From $49 a month for each agent.", "Your pricing page");

/** One message for each company in the first board column, by company name. */
export const FIND_DRAFTS: DraftBook = {
  "Willow Air": {
    ...address({
      to: "Hugo Lind",
      role: "Head of Customer Care, Willow Air",
      email: "hugo@willowair.example",
      state: "Verified",
    }),
    subject: "Three complaints about your chat this week",
    groups: [
      {
        title: "What Willow Air says",
        proofs: [
          proof(
            "W1",
            "Travellers complain",
            "The chat told me my refund was done. It was not.",
            "Public review, 2 Jan",
          ),
          proof(
            "W2",
            "Busy weeks ahead",
            "We carry 40,000 people in half term week.",
            "News page, 18 Dec",
          ),
        ],
      },
      { title: "What you say", proofs: [PRODUCT, TOOLS] },
    ],
    body: [
      line(
        "Three travellers wrote this week that your chat promised a refund that never came.",
        "W1",
      ),
      line(
        "Fernlight replays what the chat did, step by step, so your team can see where the promise was made.",
        "F1",
      ),
      line(
        "It reads from Zendesk, which you already use, so there is nothing new for your people to learn.",
        "F2",
      ),
      line("Half term is your busiest week, and that is a hard time to find this by hand.", "W2"),
      line("Shall I replay those three chats and send you what I see?"),
    ],
    short: [
      line(
        "Three travellers wrote this week that your chat promised a refund that never came.",
        "W1",
      ),
      line("Fernlight shows the step where that went wrong.", "F1"),
      line("Shall I replay those three chats for you?"),
    ],
    leftOut: {
      text: "Willow Air cut two routes in December.",
      reason: "Left out. It has nothing to do with the chat.",
    },
  },
  "Northwind Parcel": {
    ...address({
      to: "Owen Price",
      role: "Support Operations Lead, Northwind Parcel",
      email: "owen@northwind.example",
      state: "Published",
    }),
    subject: "Your four chat readers",
    groups: [
      {
        title: "What Northwind says",
        proofs: [
          proof(
            "N1",
            "Hiring four people",
            "You will read 200 chats a day and mark the wrong answers.",
            "Job post, 29 Dec",
          ),
          proof(
            "N2",
            "The tool they use",
            "You know your way around Intercom.",
            "Job post, 29 Dec",
          ),
        ],
      },
      { title: "What you say", proofs: [PRODUCT, PRICE] },
    ],
    body: [
      line(
        "You are hiring four people to read 200 chats a day each and mark the wrong answers.",
        "N1",
      ),
      line(
        "Fernlight does the first read. It shows the steps behind each answer and puts the odd ones on top.",
        "F1",
      ),
      line("Your new people could then spend the day fixing answers, not looking for them.", "N1"),
      line("It works with Intercom, and one agent costs $49 a month.", "F2"),
      line("Could I show you one day of your own chats before you sign the four contracts?"),
    ],
    short: [
      line("You are hiring four people to read chats and mark the wrong answers.", "N1"),
      line("Fernlight does the first read, so they can spend the day fixing.", "F1"),
      line("Could I show you one day of your own chats?"),
    ],
    leftOut: {
      text: "Parcels were late in the week before the holidays.",
      reason: "Left out. Owen runs support, not delivery.",
    },
  },
  "Redwood Clinics": {
    ...address({
      to: "Grace Kim",
      role: "Patient Support Manager, Redwood Clinics",
      email: "grace@redwoodclinics.example",
      state: "Verified",
    }),
    subject: "Before your helpdesk test ends",
    groups: [
      {
        title: "What Redwood says",
        proofs: [
          proof(
            "R1",
            "A test is running",
            "We are trying an AI helpdesk in two of our clinics until February.",
            "Newsletter, December",
          ),
          proof(
            "R2",
            "What worries them",
            "A wrong answer about medicine is not a small mistake.",
            "Talk, 12 Nov",
          ),
        ],
      },
      { title: "What you say", proofs: [PRODUCT, TOOLS] },
    ],
    body: [
      line("Your newsletter says two clinics are trying an AI helpdesk until February.", "R1"),
      line(
        "In November you said a wrong answer about medicine is not a small mistake. I agree.",
        "R2",
      ),
      line(
        "Fernlight shows every step the helpdesk took before it answered, so you can judge the test on facts.",
        "F1",
      ),
      line("Setting it up takes one login, and it can come out again when the test ends.", "F2"),
      line("Would a list of every medicine answer from the first month help you decide?"),
    ],
    short: [
      line("Two of your clinics are trying an AI helpdesk until February.", "R1"),
      line(
        "Fernlight shows every step behind each answer, so you can judge the test on facts.",
        "F1",
      ),
      line("Would a list of the medicine answers help?"),
    ],
    leftOut: {
      text: "One clinic has a low star rating.",
      reason: "Left out. It is about waiting times, not about the helpdesk.",
    },
  },
  "Brightwell Dental": {
    ...address({
      to: "James Cole",
      role: "Operations Manager, Brightwell Dental",
      email: "james@brightwell.example",
      state: "Published",
    }),
    subject: "Three months with your booking chat",
    groups: [
      {
        title: "What Brightwell says",
        proofs: [
          proof(
            "B1",
            "New tool in October",
            "Ask our new chat for a visit, day or night.",
            "Home page, October",
          ),
          proof("B2", "A small team", "Four of us look after 11 practices.", "Team page"),
        ],
      },
      { title: "What you say", proofs: [PRODUCT, PRICE] },
    ],
    body: [
      line("Your new chat has booked dental visits for three months now, day and night.", "B1"),
      line(
        "With four people for 11 practices, I guess nobody has time to read what it says at 2 in the morning.",
        "B2",
      ),
      line(
        "Fernlight reads along and shows the visits it booked wrong, with the step that caused each one.",
        "F1",
      ),
      line("One agent is $49 a month, however many practices you have.", "F2"),
      line("Shall I look at one week of night bookings and send you the odd ones?"),
    ],
    short: [
      line("Your new chat has booked visits day and night since October.", "B1"),
      line("Fernlight shows the ones it booked wrong, and why.", "F1"),
      line("Shall I look at one week of night bookings?"),
    ],
    leftOut: {
      text: "Brightwell closed a practice in the autumn.",
      reason: "Left out. It may be sad news for the team.",
    },
  },
  "Stonegate Rail": {
    ...address({
      to: "Paul Reyes",
      role: "Head of Passenger Service, Stonegate Rail",
      email: "paul@stonegaterail.example",
      state: "Published",
    }),
    subject: "What your chat said in the storm",
    groups: [
      {
        title: "What Stonegate says",
        proofs: [
          proof(
            "S1",
            "The storm",
            "Our chat gave some passengers old train times. We are sorry.",
            "Service page, 28 Dec",
          ),
          proof("S2", "A promise", "We will find out how this happened.", "Service page, 28 Dec"),
        ],
      },
      { title: "What you say", proofs: [PRODUCT, TOOLS] },
    ],
    body: [
      line(
        "You told passengers openly that your chat gave out old train times in the storm.",
        "S1",
      ),
      line("You also promised to find out how it happened.", "S2"),
      line(
        "Fernlight can replay those chats step by step and show where the old times came from.",
        "F1",
      ),
      line(
        "It needs one login to your support tool, and your chat keeps running while we look.",
        "F2",
      ),
      line("Would it help to have that answer on one page before the next storm?"),
    ],
    short: [
      line("You promised to find out why your chat gave old train times in the storm.", "S2"),
      line("Fernlight can replay those chats and show the step that went wrong.", "F1"),
      line("Would that help before the next one?"),
    ],
    leftOut: {
      text: "Passengers posted angry pictures from the platform.",
      reason: "Left out. Paul knows, and it would feel like an attack.",
    },
  },
};
