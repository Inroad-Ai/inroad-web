"use client";

import { AnimatePresence, motion } from "framer-motion";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { LANDING, type LandingPipeline } from "@/lib/landing/landing-copy";

import { LandingIcon } from "./LandingIcon";

const SIDEBAR = [
  { icon: "home", label: "Today" },
  { icon: "building", label: "Companies", on: true },
  { icon: "users", label: "People" },
  { icon: "mail", label: "Messages" },
  { icon: "kanban", label: "Stages" },
  { icon: "plug", label: "Connections" },
];

/** An example of the workspace for the goal picked above: what was found, and the first draft. */
export function HeroWindow({ pipeline }: { pipeline: LandingPipeline }) {
  const { example, proof } = LANDING[pipeline];

  return (
    <div className="lp-window lp-window-raised mx-auto max-w-5xl">
      <div className="lp-window-bar">
        <span className="text-ink-muted">Workspace</span>
        <span className="text-ink-faint">/</span>
        <span className="font-sans-semibold">Companies</span>
        <span className="lp-tag ml-auto">Example</span>
      </div>
      <div className="flex">
        <ul aria-hidden="true" className="hidden w-44 border-r border-line bg-side p-3 md:block">
          {SIDEBAR.map((item) => (
            <li
              key={item.label}
              className={`flex items-center gap-2 rounded-chip px-2.5 py-2 text-xs ${
                item.on ? "bg-accent-subtle font-sans-semibold text-accent" : "text-ink-muted"
              }`}
            >
              <LandingIcon n={item.icon} size="xs" />
              {item.label}
            </li>
          ))}
        </ul>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pipeline}
            className="grid min-w-0 flex-1 gap-4 p-4 sm:p-5 lg:grid-cols-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="min-w-0">
              <p className="text-xs text-ink-muted">You asked for</p>
              <p className="mt-1 text-sm font-sans-medium">{example.request}</p>
              {/* A tag is shown once for a run of rows that share it. */}
              <ul className="mt-3 grid gap-2">
                {example.rows.map((row, index) => (
                  <motion.li
                    key={row.name}
                    className="lp-row"
                    initial={{ x: -10 }}
                    animate={{ x: 0 }}
                    transition={{ delay: 0.1 + index * 0.08 }}
                  >
                    <CompanyLogo logoUrl={null} seed={row.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-sans-semibold">{row.name}</span>
                        {row.tag === example.rows[index - 1]?.tag ? null : (
                          <span className="lp-tag lp-tag-blue">{row.tag}</span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-muted">{row.detail}</span>
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
            <div className="flex min-w-0 flex-col rounded-chip bg-mist p-4">
              <p className="text-xs font-sans-semibold text-ink-muted">{example.draftLabel}</p>
              <p className="mt-1 text-xs text-ink-muted">
                To {proof.to}, {proof.role}
              </p>
              <p className="mt-3 rounded-chip border border-line bg-paper p-3 text-sm">
                {example.draft}
              </p>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-success">
                <LandingIcon n="check" size="xs" />
                Built from facts on their public pages
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                <span className="inline-flex items-center gap-1.5 rounded-chip bg-accent px-3 py-2 text-xs font-sans-semibold text-on-ink">
                  <LandingIcon n="send" size="xs" />
                  Send from Gmail
                </span>
                <span className="rounded-chip border border-line-strong bg-paper px-3 py-2 text-xs font-sans-semibold">
                  Edit
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
