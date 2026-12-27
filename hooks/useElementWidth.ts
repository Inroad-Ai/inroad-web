import { useCallback, useEffect, useState } from "react";

/** The width of an element, followed as it changes. Zero until it is drawn. */
export function useElementWidth<T extends HTMLElement>(): [(node: T | null) => void, number] {
  const [node, setNode] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  const ref = useCallback((next: T | null) => setNode(next), []);
  useEffect(() => {
    if (!node) return;
    setWidth(Math.floor(node.clientWidth));
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(Math.floor(node.clientWidth)));
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [ref, width];
}
