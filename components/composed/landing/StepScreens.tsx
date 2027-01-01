import { motion } from "framer-motion";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import type { StepId } from "@/lib/landing/landing-copy";
import type { StepExample } from "@/lib/landing/step-examples";

// Moves only: the words can be read before the animation, or without it.
const enter = (index: number) => ({
  initial: { y: 10 },
  animate: { y: 0 },
  transition: { delay: 0.1 + index * 0.12 },
});

type ScreenProps = { example: StepExample };

function Profile({ example }: ScreenProps) {
  return (
    <div>
      <motion.p
        {...enter(0)}
        className="ml-auto max-w-bubble rounded-card bg-accent px-4 py-3 text-sm text-on-ink"
      >
        {example.asked}
      </motion.p>
      <p className="mt-5 text-xs font-sans-semibold text-ink-muted">What we understood</p>
      <dl className="mt-2 grid gap-2">
        {example.understood.map(([label, value], index) => (
          <motion.div key={label} {...enter(index + 1)} className="lp-row">
            <dt className="w-20 shrink-0 text-xs text-ink-muted">{label}</dt>
            <dd className="flex flex-1 items-center justify-between gap-2 text-sm font-sans-medium">
              {value}
              <span className="text-success">
                <Ic n="check" size="s" />
              </span>
            </dd>
          </motion.div>
        ))}
      </dl>
    </div>
  );
}

function Match({ example }: ScreenProps) {
  return (
    <ul className="grid gap-3">
      {example.matches.map((match, index) => (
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

function Research({ example }: ScreenProps) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <CompanyLogo logoUrl={null} seed={example.matches[0]?.name ?? ""} size="md" />
        <div>
          <p className="text-sm font-sans-semibold">{example.matches[0]?.name}</p>
          <p className="text-xs text-ink-muted">{example.about}</p>
        </div>
      </div>
      <motion.blockquote {...enter(1)} className="mt-4 rounded-card bg-mist p-4 text-sm">
        &quot;{example.quote.before} <span className="lp-mark">{example.quote.marked}</span>{" "}
        {example.quote.after}&quot;
        <footer className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
          <Ic n="link" size="xs" />
          {example.quote.source}
        </footer>
      </motion.blockquote>
      <dl className="mt-3 grid gap-2">
        {example.facts.map(([label, value], index) => (
          <motion.div key={label} {...enter(index + 2)} className="lp-row">
            <dt className="w-20 shrink-0 text-xs text-ink-muted">{label}</dt>
            <dd className="text-sm">{value}</dd>
          </motion.div>
        ))}
      </dl>
    </div>
  );
}

function Write({ example }: ScreenProps) {
  return (
    <div>
      <p className="text-xs text-ink-muted">To {example.to}</p>
      <motion.p {...enter(0)} className="mt-2 rounded-card p-4 text-sm shadow-card">
        {example.message}
      </motion.p>
      <ul className="mt-4 grid gap-2">
        {example.checks.map((check, index) => (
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

function Track({ example }: ScreenProps) {
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-3">
        {example.board.map((column, index) => (
          <motion.div key={column.stage} {...enter(index)} className="rounded-card bg-mist p-2.5">
            <p className="px-1 text-xs font-sans-semibold text-ink-muted">{column.stage}</p>
            <div className="mt-2 rounded-md bg-paper p-3 shadow-card">
              <CompanyLogo logoUrl={null} seed={column.card} size="sm" />
              <p className="mt-2 text-xs font-sans-semibold">{column.card}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <motion.p
        {...enter(4)}
        className="mt-4 flex items-center gap-2 rounded-card bg-success-subtle p-3 text-sm text-success"
      >
        <Ic n="mail" size="s" />
        {example.replied}
      </motion.p>
    </div>
  );
}

export const STEP_SCREENS: Record<StepId, (props: ScreenProps) => React.ReactNode> = {
  profile: Profile,
  match: Match,
  research: Research,
  write: Write,
  track: Track,
};
