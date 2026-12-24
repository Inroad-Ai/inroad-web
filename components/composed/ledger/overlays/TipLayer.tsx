"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface Tip {
  text: string;
  target: HTMLElement;
}

const owner = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>("[data-tip]") : null;

/** Shows the text in `data-tip` beside whatever is under the pointer or has keyboard focus. */
export function TipLayer() {
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = (target: HTMLElement | null) =>
      setTip(target?.dataset.tip ? { text: target.dataset.tip, target } : null);
    const onOver = (event: Event) => show(owner(event.target));
    const onFocus = (event: FocusEvent) => {
      const target = owner(event.target);
      show(target?.matches(":focus-visible") ? target : null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTip(null);
    };
    const hide = () => setTip(null);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", hide);
    return () => {
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", hide);
    };
  }, []);

  useLayoutEffect(() => {
    const self = box.current;
    if (!tip || !self) return;
    const from = tip.target.getBoundingClientRect();
    const size = self.getBoundingClientRect();
    const beside = tip.target.closest(".nar") !== null;
    const middle = from.left + from.width / 2 - size.width / 2;
    const left = beside
      ? from.right + 10
      : Math.max(8, Math.min(innerWidth - size.width - 8, middle));
    const under = from.bottom + size.height + 10 > innerHeight;
    const top = beside
      ? from.top + from.height / 2 - size.height / 2
      : under
        ? from.top - size.height - 7
        : from.bottom + 7;
    self.style.left = `${left}px`;
    self.style.top = `${top}px`;
  }, [tip]);

  return tip ? (
    <div className="tipbox" role="tooltip" ref={box}>
      {tip.text}
    </div>
  ) : null;
}
