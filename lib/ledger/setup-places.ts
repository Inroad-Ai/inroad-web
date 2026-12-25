const PLACES = `
  Pakistan, Lahore, Karachi, Islamabad, Rawalpindi, Multan, Faisalabad, Sialkot,
  Peshawar, Quetta, Hyderabad, India, Delhi, Mumbai, Bangalore, Bangladesh, Dhaka,
  Sri Lanka, Nepal, Gulf, Dubai, Abu Dhabi, UAE, Qatar, Doha, Saudi Arabia, Riyadh,
  Kuwait, Oman, Bahrain, Turkey, Istanbul, Egypt, Cairo, Africa, Nigeria, Lagos, Kenya,
  Nairobi, Ghana, Accra, South Africa, Europe, UK, England, London, Manchester, Ireland,
  Germany, Berlin, France, Paris, Spain, Portugal, Lisbon, Italy, Netherlands, Amsterdam,
  US, USA, America, New York, San Francisco, Austin, Texas, California, Canada, Toronto,
  Brazil, Japan, Tokyo, China, Singapore, Malaysia, Indonesia, Asia, Australia, Sydney,
  Leeds, Birmingham, Glasgow, Edinburgh, Scotland, Wales, Liverpool, Bristol, Sheffield,
  Dublin, Belfast, Munich, Hamburg, Frankfurt, Cologne, Madrid, Barcelona, Milan, Rome,
  Vienna, Austria, Zurich, Switzerland, Brussels, Belgium, Stockholm, Sweden, Oslo,
  Norway, Copenhagen, Denmark, Finland, Helsinki, Warsaw, Poland, Prague, Greece, Athens,
  Rotterdam, Chicago, Boston, Seattle, Los Angeles, Miami, Denver, Atlanta, Houston,
  Dallas, Washington, Vancouver, Montreal, Mexico, Argentina, Chile, Colombia, Melbourne,
  New Zealand, Jeddah, Sharjah, Ankara, Lebanon, Beirut, Jordan, Amman, Morocco, Tunisia,
  Uganda, Kampala, Rwanda, Kigali, Ethiopia, Tanzania, Senegal, Cape Town, Johannesburg,
  Kolkata, Chennai, Pune, Colombo, Kathmandu, Philippines, Manila, Vietnam, Thailand,
  Bangkok, Jakarta, Korea, Seoul, Hong Kong, Taiwan, Osaka
`
  .split(",")
  .map((name) => name.trim());
/** Short names that are also plain words need their capitals. */
const NEEDS_CAPITALS = /^(US|UK|UAE|USA)$/;

/** Words with a capital that can stand after “in” and are not a place. */
const NOT_A_PLACE =
  /^(?:january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|spring|summer|autumn|winter|english|urdu|arabic|german|french|spanish|hindi|python|java|javascript|typescript|react|excel|figma|photoshop|sap|office|word|google|marketing|sales|design|finance|fintech|health|healthcare|tech|technology|software|data|science|education|farming|retail|climate|law|medicine|nursing|engineering|business|product|general|person|my|our|the|a|an|i|any|person|both|all|one)$/i;
/** A name after “in”, for a town that is not in the list. */
const AFTER_IN =
  /\b(?:in|near|around)\s+([A-Z][a-zà-ÿ]{2,}(?:[ -][A-Z][a-zà-ÿ]+)?)(?:\s+(?:and|or)\s+([A-Z][a-zà-ÿ]{2,}))?/g;

/** The places a person named, in the order they wrote them. */
export function placesIn(text: string): string[] {
  const known = PLACES.map((name) => ({
    name,
    at: text.search(new RegExp(`\\b${name}\\b`, NEEDS_CAPITALS.test(name) ? "" : "i")),
  })).filter(({ at }) => at >= 0);
  const written = [...text.matchAll(AFTER_IN)].flatMap((match) =>
    match
      .slice(1)
      .flatMap((name) =>
        name && !name.split(/[ -]/).some((word) => NOT_A_PLACE.test(word))
          ? [{ name, at: text.indexOf(name, match.index) }]
          : [],
      ),
  );
  const found = [...known, ...written].filter(({ name, at }, index, all) =>
    all.every((other, place) => {
      if (place === index) return true;
      const inside = other.at <= at && other.at + other.name.length >= at + name.length;
      if (!inside) return true;
      return other.name.length === name.length && place > index;
    }),
  );
  return found.sort((one, two) => one.at - two.at).map(({ name }) => name);
}

/** The words without a place at their end, which has a line of its own: “Chefs in Lahore”. */
export function withoutPlace(text: string): string {
  const match = /^(.+)\s+(?:in|near|around|from|based in)\s+(.+)$/i.exec(text.trim());
  const [, before = "", tail = ""] = match ?? [];
  const places = placesIn(`in ${tail}`);
  if (!before || !places.length) return text;
  const rest = places.reduce((left, name) => left.replace(new RegExp(name, "i"), ""), tail);
  return /^(?:[\s,]|and\b|or\b|the\b)*$/i.test(rest)
    ? before.replace(/[,\s]+(?:based)?$/i, "")
    : text;
}
