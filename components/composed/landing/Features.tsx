"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";

import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const inView = { once: true, amount: 0.6 } as const;

const pop = (index: number) => ({
  initial: { opacity: 0, y: 8 },
  whileInView: { opacity: 1, y: 0 },
  viewport: inView,
  transition: { delay: 0.15 + index * 0.18 },
});

function FeatureCard({
  icon,
  title,
  body,
  wide = false,
  delay = 0,
  children,
}: {
  icon: string;
  title: string;
  body: string;
  wide?: boolean;
  delay?: number;
  children: ReactNode;
}) {
  return (
    <Reveal
      delay={delay}
      className={`lp-card flex flex-col p-2 ${wide ? "lg:col-span-4" : "lg:col-span-2"}`}
    >
      <div className="flex min-h-chart flex-col justify-center overflow-hidden rounded-card bg-mist p-4">
        {children}
      </div>
      <div className="p-4">
        <h3 className="flex items-center gap-2 text-base font-sans-semibold">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent-subtle text-accent">
            <Ic n={icon} size="s" />
          </span>
          {title}
        </h3>
        <p className="mt-2 text-sm text-ink-muted">{body}</p>
      </div>
    </Reveal>
  );
}

const SCORE_PARTS = [
  ["Role fit", 92],
  ["Skill fit", 84],
  ["Level", 100],
  ["How recent", 70],
] as const;

function Score() {
  return (
    <div className="grid items-center gap-5 sm:grid-cols-3">
      <div className="text-center">
        <p className="text-4xl font-sans-bold text-accent">87</p>
        <p className="text-xs text-ink-muted">Product design intern</p>
      </div>
      <ul className="grid gap-3 sm:col-span-2">
        {SCORE_PARTS.map(([label, value], index) => (
          <li key={label} className="rounded-md bg-paper p-2.5 shadow-card">
            <span className="flex justify-between text-xs font-sans-medium">
              {label}
              <span className="font-mono text-ink-muted">{value}</span>
            </span>
            <span className="mt-1.5 block h-1.5 rounded-full bg-accent-subtle">
              <motion.span
                className="block h-full rounded-full bg-accent"
                initial={{ width: 0 }}
                whileInView={{ width: `${value}%` }}
                viewport={inView}
                transition={{ duration: 0.9, delay: index * 0.1 }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Sources() {
  return (
    <motion.blockquote {...pop(0)} className="rounded-card bg-paper p-4 text-sm shadow-card">
      &quot;Our assistant now answers <span className="lp-mark">4,000 guest questions</span> a
      week.&quot;
      <footer className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
        <span className="lp-pill">
          <Ic n="link" size="xs" />
          larkspur.example/news
        </span>
      </footer>
    </motion.blockquote>
  );
}

const PEOPLE = [
  ["Tomas Berg", "Head of Support", "Verified", "bg-success-subtle text-success"],
  ["Ana Ruiz", "Operations Lead", "Published", "bg-accent-subtle text-accent"],
  ["Lee Novak", "Founder", "Guessed", "bg-warning-subtle text-warning"],
] as const;

function People() {
  return (
    <ul className="grid gap-2">
      {PEOPLE.map(([name, role, status, tone], index) => (
        <motion.li key={name} {...pop(index)} className="lp-row bg-paper">
          <CompanyLogo logoUrl={null} seed={name} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-sans-semibold">{name}</span>
            <span className="block truncate text-xs text-ink-muted">{role}</span>
          </span>
          <span className={`rounded-full px-2 py-0.5 text-2xs font-sans-semibold ${tone}`}>
            {status}
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

function Checker() {
  return (
    <ul className="grid gap-2 text-sm">
      {["I would love to pick your brain.", "You are clearly the best in the industry."].map(
        (line, index) => (
          <motion.li key={line} {...pop(index)} className="lp-row bg-paper">
            <span className="text-error">
              <Ic n="x" size="s" />
            </span>
            <s className="text-ink-muted">{line}</s>
          </motion.li>
        ),
      )}
      <motion.li {...pop(2)} className="lp-row bg-paper">
        <span className="text-success">
          <Ic n="check" size="s" />
        </span>
        Your job post says someone will check answers by hand.
      </motion.li>
    </ul>
  );
}

function Send() {
  return (
    <motion.div {...pop(0)} className="rounded-card bg-paper p-4 shadow-card">
      <p className="text-xs text-ink-muted">From your Gmail</p>
      <p className="mt-1 text-sm font-sans-semibold">Your booking page and my clinic project</p>
      <motion.p {...pop(1)} className="mt-3 flex items-center gap-2 text-sm text-accent">
        <Ic n="cal" size="s" />
        Scheduled for Tue, 9:00
      </motion.p>
      <motion.p {...pop(2)} className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
        <Ic n="shield" size="xs" />
        Daily cap and do-not-contact list checked
      </motion.p>
    </motion.div>
  );
}

function Replies() {
  return (
    <div className="grid gap-2">
      {[
        ["mail", "Mara replied", "Follow-ups stopped"],
        ["clock", "Follow-up due", "Juniper Pay, no reply in 5 days"],
        ["bell", "New hiring post", "Fits your target role"],
      ].map(([icon, title, detail], index) => (
        <motion.div key={title} {...pop(index)} className="lp-row bg-paper">
          <span className="text-accent">
            <Ic n={icon ?? "bell"} size="s" />
          </span>
          <span>
            <span className="block text-sm font-sans-semibold">{title}</span>
            <span className="block text-xs text-ink-muted">{detail}</span>
          </span>
        </motion.div>
      ))}
    </div>
  );
}

function Ask() {
  return (
    <div className="grid gap-2 text-sm">
      <motion.p
        {...pop(0)}
        className="ml-auto max-w-bubble rounded-card bg-accent px-3 py-2 text-on-ink"
      >
        Who should I follow up with today?
      </motion.p>
      <motion.p {...pop(1)} className="max-w-bubble rounded-card bg-paper px-3 py-2 shadow-card">
        Juniper Pay. No reply in 5 days. I can write a follow-up for you to check.
      </motion.p>
      <motion.div {...pop(2)} className="flex gap-2">
        <span className="rounded-full bg-accent px-3 py-1.5 text-xs font-sans-semibold text-on-ink">
          Approve
        </span>
        <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-sans-semibold shadow-card">
          Not now
        </span>
      </motion.div>
    </div>
  );
}

function Tailor() {
  return (
    <ul className="grid gap-2">
      {[
        ["User testing", "Strong", "bg-success-subtle text-success"],
        ["Booking flows", "Strong", "bg-success-subtle text-success"],
        ["Design systems", "Some", "bg-warning-subtle text-warning"],
        ["Motion design", "Missing", "bg-error-subtle text-error"],
      ].map(([need, level, tone], index) => (
        <motion.li key={need} {...pop(index)} className="lp-row justify-between bg-paper">
          <span className="text-sm">{need}</span>
          <span className={`rounded-full px-2 py-0.5 text-2xs font-sans-semibold ${tone}`}>
            {level}
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

export function Features() {
  return (
    <section id="features" className="lp-section bg-paper">
      <div className="lp-wrap">
        <SectionHeading
          eyebrow="Features"
          title="Everything between"
          quiet="the search and the reply."
        >
          The slow parts done for you, with the reasons and the sources left where you can see them.
        </SectionHeading>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <FeatureCard
            wide
            icon="target"
            title="A score you can take apart"
            body="Role, skills, level and how recent the post is. Plain rules, so the same input gives the same score."
          >
            <Score />
          </FeatureCard>
          <FeatureCard
            delay={0.08}
            icon="link"
            title="Research with sources"
            body="Sourced facts keep the exact words and the page they came from."
          >
            <Sources />
          </FeatureCard>
          <FeatureCard
            icon="users"
            title="The right person"
            body="Who is worth writing to, and how far their address can be trusted."
          >
            <People />
          </FeatureCard>
          <FeatureCard
            delay={0.08}
            icon="shield"
            title="Drafts that get checked"
            body="Invented praise, stock phrases and links are rejected before you see the draft."
          >
            <Checker />
          </FeatureCard>
          <FeatureCard
            delay={0.16}
            icon="send"
            title="Send from your Gmail"
            body="Save a draft, send now or schedule it. The same draft never goes out twice."
          >
            <Send />
          </FeatureCard>
          <FeatureCard
            icon="bell"
            title="Nothing slips"
            body="Replies, bounces, due follow-ups and new hiring posts in one daily list."
          >
            <Replies />
          </FeatureCard>
          <FeatureCard
            delay={0.08}
            icon="spark"
            title="Ask InRoad"
            body="Ask about your pipeline. Anything that changes data waits for your approval."
          >
            <Ask />
          </FeatureCard>
          <FeatureCard
            delay={0.16}
            icon="file"
            title="Tailor your resume"
            body="See how your resume meets one role, with edits to lines you already wrote."
          >
            <Tailor />
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
