import { settingsStores } from "./settings-store";

const ZONES: Record<string, string> = {
  Karachi: "Asia/Karachi",
  Lahore: "Asia/Karachi",
  Dubai: "Asia/Dubai",
  Berlin: "Europe/Berlin",
  London: "Europe/London",
  "New York": "America/New_York",
};
export const CITY_NAMES = Object.keys(ZONES);

/** More cities that a person may name, or that a computer may be set to. */
const MORE_ZONES: Record<string, string> = Object.fromEntries(
  Object.entries({
    "Asia/Karachi":
      "Islamabad, Rawalpindi, Multan, Faisalabad, Sialkot, Peshawar, Quetta, Hyderabad",
    "Asia/Kolkata": "Kolkata, Delhi, Mumbai, Bangalore, Chennai, Pune",
    "Asia/Dhaka": "Dhaka",
    "Asia/Colombo": "Colombo",
    "Asia/Kathmandu": "Kathmandu",
    "Asia/Dubai": "Abu Dhabi, Sharjah",
    "Asia/Qatar": "Doha",
    "Asia/Riyadh": "Riyadh, Jeddah",
    "Europe/Istanbul": "Istanbul, Ankara",
    "Africa/Cairo": "Cairo",
    "Africa/Lagos": "Lagos",
    "Africa/Nairobi": "Nairobi",
    "Africa/Accra": "Accra",
    "Africa/Kampala": "Kampala",
    "Africa/Kigali": "Kigali",
    "Africa/Johannesburg": "Johannesburg, Cape Town",
    "Asia/Beirut": "Beirut",
    "Asia/Amman": "Amman",
    "Europe/London":
      "Manchester, Leeds, Birmingham, Glasgow, Edinburgh, Liverpool, Bristol, Sheffield, Belfast",
    "Europe/Dublin": "Dublin",
    "Europe/Berlin": "Munich, Hamburg, Frankfurt, Cologne",
    "Europe/Paris": "Paris",
    "Europe/Lisbon": "Lisbon",
    "Europe/Madrid": "Madrid, Barcelona",
    "Europe/Rome": "Rome, Milan",
    "Europe/Amsterdam": "Amsterdam, Rotterdam",
    "Europe/Vienna": "Vienna",
    "Europe/Zurich": "Zurich",
    "Europe/Brussels": "Brussels",
    "Europe/Stockholm": "Stockholm",
    "Europe/Oslo": "Oslo",
    "Europe/Copenhagen": "Copenhagen",
    "Europe/Helsinki": "Helsinki",
    "Europe/Warsaw": "Warsaw",
    "Europe/Prague": "Prague",
    "Europe/Athens": "Athens",
    "America/New_York": "Boston, Atlanta, Miami, Washington",
    "America/Chicago": "Chicago, Austin, Houston, Dallas",
    "America/Denver": "Denver",
    "America/Los_Angeles": "Los Angeles, San Francisco, Seattle",
    "America/Toronto": "Toronto, Montreal",
    "America/Vancouver": "Vancouver",
    "Asia/Tokyo": "Tokyo, Osaka",
    "Asia/Seoul": "Seoul",
    "Asia/Singapore": "Singapore",
    "Asia/Hong_Kong": "Hong Kong",
    "Asia/Manila": "Manila",
    "Asia/Bangkok": "Bangkok",
    "Asia/Jakarta": "Jakarta",
    "Australia/Sydney": "Sydney",
    "Australia/Melbourne": "Melbourne",
  }).flatMap(([zone, cities]) => cities.split(", ").map((city) => [city, zone] as const)),
);
const zoneOf = (city: string): string | undefined => ZONES[city] ?? MORE_ZONES[city];

/** Old names that some computers still give. */
const OLD_NAMES: Record<string, string> = { Calcutta: "Kolkata", Katmandu: "Kathmandu" };

/** A city for the time zone of this computer, such as Berlin for Europe/Berlin. */
export function cityOfZone(zone: string): string {
  const name = (zone.split("/").at(-1) ?? zone).replace(/_/g, " ");
  return OLD_NAMES[name] ?? name;
}

/** The first of these places whose time we know. A country can have many clocks, so it is none. */
export const cityAmong = (places: string[]): string =>
  places.find((place) => zoneOf(place) !== undefined) ?? "";

/** The time in a city, like 14:05. A city we do not know came from this computer, so its clock counts. */
export const clockIn = (city: string, now: Date): string =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: zoneOf(city),
  }).format(now);

/** The person's own time, from the city in Settings. Every page that writes a time down uses it. */
export const myClock = (now: Date): string => clockIn(settingsStores.of("find").get().city, now);

/** "Today at 14:05". Only for use after a press, never while a page is drawn. */
export const clockNow = (): string => `today at ${myClock(new Date())}`;
