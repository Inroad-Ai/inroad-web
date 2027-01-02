"use client";

import { useEffect, useState } from "react";

import { sectionAt } from "@/lib/section-in-view";

/** A part counts as being read once its top passes this share of the window. */
const LINE = 0.35;

/** Which part of the page is being read, by element id, and a way to say which one was picked.
 * A picked part stays until the person scrolls: the last parts of a page are too short to
 * reach the top of the window. */
export function useSectionInView(ids: readonly string[]) {
  const [seen, setSeen] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const key = ids.join(" ");

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const places = key.split(" ").flatMap((id) => {
        const part = document.getElementById(id);
        return part ? [{ id, top: part.getBoundingClientRect().top }] : [];
      });
      setSeen(sectionAt(places, window.innerHeight * LINE));
    };
    const later = () => {
      frame ||= requestAnimationFrame(look);
    };
    const release = () => setPicked(null);
    later();
    // Captured, so it also hears a page that scrolls inside a panel.
    window.addEventListener("scroll", later, { capture: true, passive: true });
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    // Parts arrive while a search runs, which moves the others without a scroll.
    const resized = new ResizeObserver(later);
    resized.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later, { capture: true });
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
      resized.disconnect();
    };
  }, [key]);

  return { active: picked ?? seen, pick: setPicked };
}
