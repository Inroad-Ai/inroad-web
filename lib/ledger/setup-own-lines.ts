/** Turns the few words a person typed after a fact into one sentence of a message. */

const close = (text: string) =>
  text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.,;:\s]+$/, "");
const lowFirst = (text: string) =>
  /^[A-Z]{2}/.test(text) || /^I\b/.test(text)
    ? text
    : `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
const upFirst = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const end = (text: string) => (/[?]$/.test(text) ? text : `${text}.`);

const SENTENCE = /^(?:i|i'm|i’m|i've|i’ve|we|we're|we’re|my|our|it|it's|it’s)\b/i;
const ARTICLE = /^(?:an?|the)\b/i;
const DID =
  /^(?:(?!need|speed|seed|feed|bed|red|med)[a-z]+ed|ran|built|led|made|wrote|taught|won|grew|set up|sold|began|drew|kept|gave|took|found|cut|brought|went|won)\b/i;
const DOES =
  /^(?:helps|finds|checks|shows|makes|turns|tests|tracks|reads|writes|watches|replays|records|sends|keeps|saves|gives|lets|builds|runs|answers|cleans|sorts|plans|books|counts|teaches|connects|creates|delivers|repairs|fixes|stops|tells|translates|measures|manages)\b/i;
const ROLE =
  /^(?:[a-z-]*(?:er|or|ist|ian|eer)|nurse|student|chef|head|lead|founder|intern|architect|assistant|consultant|accountant|graduate|freelance|senior|junior|data|software|product|web|mobile|graphic|sales|project|medical|primary|school|final)\b/i;

const WORKS = /^(?:run|own|teach|study|work|make|build|sell|design|write)\b/i;
/** “Bike mechanic” or “Bakery owner in Leeds”: the word before “at”, “in” or a comma names the work. */
const WORKER =
  /(?:\b(?:mechanic|nurse|student|chef|cook|baker|head|lead|founder|intern|architect|assistant|consultant|accountant|graduate|freelancer|officer|clerk|guide|pilot|midwife|plumber|vet|coach|judge)|[a-z]*(?:ist|ian|eer|ster|maker|worker|owner|keeper|driver|seller|teacher|designer|writer|manager|developer|trainer|farmer|dresser|tutor|tailor|doctor|director|editor|actor|author|operator))$/i;
const naming = (text: string) =>
  text.split(/,|\s(?:at|in|for|with|who|from|of|and|on)\s/i)[0] ?? "";

/** The one thing a person is proud of: “Ran a night shift” becomes “I ran a night shift.” */
export function proofLine(words: string): string {
  const text = close(words);
  if (SENTENCE.test(text)) return end(upFirst(text));
  if (DID.test(text)) return end(`I ${lowFirst(text)}`);
  return end(`My best proof so far: ${ARTICLE.test(text) ? lowFirst(text) : text}`);
}

/** Who the person is: “Nurse at a clinic” becomes “I am a nurse at a clinic.” */
export function aboutMeLine(words: string): string {
  const text = close(words);
  if (SENTENCE.test(text)) return end(upFirst(text));
  if (DID.test(text)) return end(`I ${lowFirst(text)}`);
  if (WORKS.test(text)) return end(`I ${lowFirst(text)}`);
  if (/^in\b/i.test(text)) return end(`I work ${lowFirst(text)}`);
  if (ARTICLE.test(text)) return end(`I am ${lowFirst(text)}`);
  if (ROLE.test(text) || WORKER.test(naming(text))) {
    const letters = /^[A-Z]{2}/.test(text);
    const vowel = letters ? /^[AEFHILMNORSX]/ : /^(?:[aeio]|un(?!i)|under)/i;
    const article = vowel.test(text) ? "an" : "a";
    return end(`I am ${article} ${lowFirst(text)}`);
  }
  return end(`About me: ${text}`);
}

/** What the person sells, in their own words. */
export function productLine(words: string): string {
  const text = close(words);
  if (SENTENCE.test(text)) return end(upFirst(text));
  if (DOES.test(text)) return end(`Our product ${lowFirst(text)}`);
  if (ARTICLE.test(text)) return end(`We sell ${lowFirst(text)}`);
  return end(`What we sell: ${text}`);
}

/** Why the person writes: “To find work” becomes “I am writing to find work.” */
export function reasonLine(words: string): string {
  const text = close(words);
  if (SENTENCE.test(text)) return end(upFirst(text));
  if (/^to\b/i.test(text)) return end(`I am writing ${lowFirst(text)}`);
  return end(`Why I am writing: ${text}`);
}

const ASKS =
  /^(?:which|what|how|where|who|why|when|is|are|do|does|did|can|could|should|would|will)\b/i;

/** What the person wants to know about a market. */
export function questionLine(words: string): string {
  const text = close(words);
  if (SENTENCE.test(text)) return end(upFirst(text));
  if (ASKS.test(text)) return `${upFirst(text.replace(/\?$/, ""))}?`;
  return end(`My question: ${text}`);
}

export const quoteOf = (words: string) => end(upFirst(close(words)));
