import { useEffect, useState } from "react";

/** False on the server and the first client render, where there is no document to portal into. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
