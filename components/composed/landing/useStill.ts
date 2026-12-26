import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Reduced motion, but false on the first render so server and browser markup match. */
export function useStill(): boolean {
  const reduced = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && reduced;
}
