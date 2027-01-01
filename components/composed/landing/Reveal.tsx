"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { LANDING_EASE } from "@/lib/landing-motion";

/** Lifts its content the first time it scrolls into view. Never hidden: a slow page or a fast
 * scroll shows the words, only without the movement. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ y: 16 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.6, delay, ease: LANDING_EASE }}
    >
      {children}
    </motion.div>
  );
}
