"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { LANDING_EASE } from "@/lib/landing-motion";

/** Fades and lifts its content the first time it scrolls into view. */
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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.6, delay, ease: LANDING_EASE }}
    >
      {children}
    </motion.div>
  );
}
