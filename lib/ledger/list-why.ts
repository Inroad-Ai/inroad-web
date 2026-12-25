import type { Item, PipelineData } from "./types";

type Quote = PipelineData["detail"]["quotes"][number];

interface Reason {
  /** What is true of the company. */
  they: string;
  /** What that has to do with the person. It is left out in a new account. */
  you: string;
  quotes: Quote[];
}

const reason = (they: string, you: string, ...said: [text: string, source: string][]): Reason => ({
  they,
  you,
  quotes: said.map(([text, source], index) => ({ id: `S${index + 1}`, text, source })),
});

const JOB: Record<string, Reason> = {
  "Quayside Tools": reason(
    "Their intern will draw a new booking page with one engineer.",
    "You did the same for a clinic, in a team of three.",
    ["You will redesign our booking page with one engineer.", "Job post, 16 Dec"],
    ["Show us one project, not ten.", "Job post, 16 Dec"],
  ),
  "Saffron Health": reason(
    "They make software for clinics, and the whole team works remote.",
    "You drew a clinic booking app, so you know their users already.",
    ["You will work on the screens our clinics use to book visits.", "Job post, 28 Dec"],
  ),
  "Beacon Maps": reason(
    "They are a small team and draw everything in Figma.",
    "You prefer small teams, and Figma is what you work in each day.",
    ["We are six people. You will sit next to all of us.", "Job post, 21 Dec"],
  ),
  "Clover Studio": reason(
    "They want a designer for three afternoons a week in their Lahore studio.",
    "You live in Lahore. You have no brand work yet, so the note says it openly.",
    ["You will turn a brand into a small website, twice a month.", "Job post, 20 Dec"],
    ["Three afternoons a week in our Lahore studio.", "Job post, 20 Dec"],
  ),
  "Marlow Energy": reason(
    "They take students, and the work is remote.",
    "You want remote work, and you can start in June. They also ask for a link to your work.",
    ["Students are welcome. Send a link to your work.", "Job post, 22 Dec"],
  ),
  "Atlas Freight": reason(
    "They want somebody who tidies up their buttons and forms in Figma.",
    "Figma you know. A design system would be new for you.",
    ["You will turn forty buttons into one set.", "Job post, 27 Dec"],
  ),
  "Lantern Books": reason(
    "They look for a designer who already reads in their app.",
    "You do, so you can say what you would change as a reader.",
    ["Best if you already read with us.", "Job post, 22 Dec"],
    ["You will make it easier to come back to a book.", "Job post, 22 Dec"],
  ),
  "Willow Air": reason(
    "They want somebody who can sit with travellers and watch them book.",
    "You ran two rounds of tests with 12 patients. Survey work is the one thing you lack.",
    ["You will test our booking with real travellers.", "Job post, 18 Dec"],
  ),
  "Pinegrove Schools": reason(
    "They want a timetable page made together with pupils and teachers.",
    "Your clinic app was used by real people too, and that is what they ask about.",
    ["Design a timetable page with pupils and teachers.", "Job post, 23 Dec"],
    ["Tell us about work that real people used.", "Job post, 23 Dec"],
  ),
  "Copper Pharmacy": reason(
    "They need small changes to their web shop, and basic HTML is enough.",
    "You know that much HTML. They also want a link to your work.",
    ["Basic HTML is enough, we teach you the rest.", "Job post, 24 Dec"],
  ),
  "Tidal Loop": reason(
    "They are 14 people who make energy from the tide.",
    "You like small teams. Half of what they ask is work with data, and that is new for you.",
    ["You will help us show our numbers in a way people understand.", "Job post, 2 Jan"],
  ),
  "Oakline Homes": reason(
    "The job is in Lahore, and it is paid.",
    "You said no to unpaid work, so it passes. They also like motion design, which you do not show yet.",
    ["A paid summer in our Lahore office.", "Job post, 2 Jan"],
  ),
  "Harbor Health": reason(
    "They want to make booking a visit easier for patients.",
    "You drew a clinic booking app and tested it with 12 patients.",
    ["You will make booking a visit easier for our patients.", "Job post, 3 Jan"],
  ),
};

const MAP: Record<string, Reason> = {
  Pulsebridge: reason(
    "They sell to clinics only, and never to patients.",
    "Most of the money in this part of the market sits with clinics, and they raised more of it in October.",
    ["We work with clinics only.", "Pulsebridge home page"],
  ),
  "Saffron Health": reason(
    "Patients meet the booking page before they meet the clinic.",
    "Whoever makes that page can sell the clinic everything that comes after it.",
    ["Booking is the front door of a clinic.", "Their website"],
  ),
  "Stillwater Mind": reason(
    "Employers pay for the talks, not the people who need them.",
    "That makes it a sale to one company instead of to thousands of people.",
    ["Your employer pays. You never see a bill.", "Their website"],
  ),
  "Copper Pharmacy": reason(
    "Home delivery grows fastest in small cities, where a pharmacy is far away.",
    "Most others still look at the big cities only.",
    ["We now deliver to 40 small cities.", "News page, 21 Dec"],
  ),
  "Fairline Cover": reason(
    "People with healthy habits pay a lower price.",
    "It shows how an insurer can use the numbers that health apps collect.",
    ["Walk more, pay less.", "Pricing page"],
  ),
  "Hearth Care": reason(
    "They watch older people at home, and won 40 clinics in their first six months.",
    "That is the fastest start on your map, with only 22 people.",
    ["Forty clinics in our first six months.", "Hearth Care news, 3 Jan"],
  ),
  "Lumen Sleep": reason(
    "Hospitals rent the device and do not have to buy it.",
    "Renting makes it easy to say yes, and the money comes in every month.",
    ["Rent it for one ward and send it back when you like.", "Pricing page"],
  ),
  "Quill Notes": reason(
    "It writes the summary of a visit, so the doctor does not have to.",
    "It does one small job well, and needs only 18 people for it.",
    ["The summary is ready before the patient has left.", "Their website"],
  ),
  "Northbay Records": reason(
    "Many clinics share one record of each patient.",
    "Once a clinic is in, it is hard to leave, so this one may be here for long.",
    ["One patient, one record, in every clinic.", "Their website"],
  ),
  "Kindred Line": reason(
    "People write first and talk later, when they feel ready.",
    "It is a cheaper start than a call, and nobody else on your map does it.",
    ["Start with a text. Talk when you are ready.", "Their website"],
  ),
  "Parcel Rx": reason(
    "They sort pills by day and send them to the door.",
    "It helps people who take many pills, and those people stay for years.",
    ["Every day has its own small bag.", "Their website"],
  ),
  "Beacon Heart": reason(
    "A clinic pays only when a nurse steps in.",
    "Nobody else on your map charges like this. If it works, others will copy it.",
    ["You pay only when a nurse steps in.", "Beacon Heart pricing page"],
    ["Our nurses watch 60 patients each night.", "Careers page"],
  ),
  "Evergreen Plan": reason(
    "They are an insurer, and they pay for checks from home.",
    "When an insurer pays, clinics have a reason to buy the tools for it.",
    ["Checks from home are part of every plan.", "Their website"],
  ),
};

const REASONS = { job: JOB, map: MAP };

/** Why a job or a company is on the list, with what they said. Null for one that nobody read yet. */
export function reasonFor(
  pipeline: "job" | "map",
  item: Item,
  fresh: boolean,
): { why: string; quotes: Quote[] } | null {
  const known = REASONS[pipeline][item.name];
  if (!known) return null;
  const { they, you, quotes } = known;
  return { why: pipeline === "job" && fresh ? they : `${they} ${you}`, quotes };
}
