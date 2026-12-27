import { motion } from "framer-motion";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import type { StepId } from "@/lib/landing/landing-copy";

const enter = (index: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + index * 0.12 },
});

const PROFILE_ROWS = [
  ["Roles", "Product design intern"],
  ["Where", "Lahore, or remote"],
  ["Skills", "User tests, booking flows"],
  ["Leave out", "Gambling companies"],
];

const MATCHES = [
  { name: "Quayside Tools", why: "Booking page work, same as your project", score: 91 },
  { name: "Juniper Pay", why: "Asks for user tests, you ran two", score: 83 },
  { name: "Saffron Health", why: "Clinic software, remote", score: 76 },
];

const BOARD = [
  { stage: "Researched", cards: ["Saffron Health"] },
  { stage: "Contacted", cards: ["Juniper Pay"] },
  { stage: "Responded", cards: ["Quayside Tools"] },
];

const CHECKS = [
  "Uses a fact from their job post",
  "No numbers the evidence does not support",
  "No links, placeholders or stock phrases",
  "Does not ask for a job or a referral",
];

function Profile() {
  return (
    <div>
      <motion.p
        {...enter(0)}
        className="ml-auto max-w-bubble rounded-card bg-accent px-4 py-3 text-sm text-on-ink"
      >
        Final year design student in Lahore. I want my first product design internship.
      </motion.p>
      <p className="mt-5 text-xs font-sans-semibold text-ink-muted">What we understood</p>
      <dl className="mt-2 grid gap-2">
        {PROFILE_ROWS.map(([label, value], index) => (
          <motion.div key={label} {...enter(index + 1)} className="lp-row">
            <dt className="w-20 shrink-0 text-xs text-ink-muted">{label}</dt>
            <dd className="text-sm font-sans-medium">{value}</dd>
            <span className="ml-auto text-success">
              <Ic n="check" size="s" />
            </span>
          </motion.div>
        ))}
      </dl>
    </div>
  );
}

function Match() {
  return (
    <ul className="grid gap-3">
      {MATCHES.map((match, index) => (
        <motion.li key={match.name} {...enter(index)} className="lp-row">
          <CompanyLogo logoUrl={null} seed={match.name} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-sans-semibold">{match.name}</span>
            <span className="block text-xs text-ink-muted">{match.why}</span>
            <span className="mt-2 block h-1.5 rounded-full bg-accent-subtle">
              <motion.span
                className="block h-full rounded-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: `${match.score}%` }}
                transition={{ delay: 0.25 + index * 0.12, duration: 0.8 }}
              />
            </span>
          </span>
          <span className="font-mono text-sm font-sans-semibold text-accent">{match.score}</span>
        </motion.li>
      ))}
    </ul>
  );
}

function Research() {
  return (
    <div>
      <div className="flex items-center gap-3">
        <CompanyLogo logoUrl={null} seed="Quayside Tools" size="md" />
        <div>
          <p className="text-sm font-sans-semibold">Quayside Tools</p>
          <p className="text-xs text-ink-muted">Booking software for small venues</p>
        </div>
      </div>
      <motion.blockquote {...enter(1)} className="mt-4 rounded-card bg-mist p-4 text-sm">
        &quot;You will <span className="lp-mark">redesign our booking page</span> with one
        engineer.&quot;
        <footer className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
          <Ic n="link" size="xs" />
          Job post, 16 Dec
        </footer>
      </motion.blockquote>
      <dl className="mt-3 grid gap-2">
        {[
          ["Hiring", "Design intern, two engineers"],
          ["Recent", "New booking widget in November"],
          ["Not found", "No public funding news"],
        ].map(([label, value], index) => (
          <motion.div key={label} {...enter(index + 2)} className="lp-row">
            <dt className="w-20 shrink-0 text-xs text-ink-muted">{label}</dt>
            <dd className="text-sm">{value}</dd>
          </motion.div>
        ))}
      </dl>
    </div>
  );
}

function Write() {
  return (
    <div>
      <p className="text-xs text-ink-muted">To Mara Lindqvist, Design Lead</p>
      <motion.p {...enter(0)} className="mt-2 rounded-card p-4 text-sm shadow-card">
        Hi Mara, your post says the intern will redesign the booking page with one engineer. Last
        spring I redesigned a clinic booking app in a team of three. Could I walk you through it?
      </motion.p>
      <ul className="mt-4 grid gap-2">
        {CHECKS.map((check, index) => (
          <motion.li key={check} {...enter(index + 1)} className="flex items-center gap-2 text-sm">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-success-subtle text-success">
              <Ic n="check" size="xs" />
            </span>
            {check}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function Track() {
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-3">
        {BOARD.map((column, index) => (
          <motion.div key={column.stage} {...enter(index)} className="rounded-card bg-mist p-2.5">
            <p className="px-1 text-xs font-sans-semibold text-ink-muted">{column.stage}</p>
            {column.cards.map((name) => (
              <div key={name} className="mt-2 rounded-md bg-paper p-3 shadow-card">
                <CompanyLogo logoUrl={null} seed={name} size="sm" />
                <p className="mt-2 text-xs font-sans-semibold">{name}</p>
              </div>
            ))}
          </motion.div>
        ))}
      </div>
      <motion.p
        {...enter(4)}
        className="mt-4 flex items-center gap-2 rounded-card bg-success-subtle p-3 text-sm text-success"
      >
        <Ic n="mail" size="s" />
        Mara replied. Follow-ups are stopped.
      </motion.p>
    </div>
  );
}

export const STEP_SCREENS: Record<StepId, () => React.ReactNode> = {
  profile: Profile,
  match: Match,
  research: Research,
  write: Write,
  track: Track,
};
