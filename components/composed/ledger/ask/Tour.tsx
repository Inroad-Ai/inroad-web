"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { sessionStore } from "@/lib/ledger/session";
import { closeOverlay } from "@/lib/ledger/ui-store";

import { useFocusTrap } from "../overlays/use-focus-trap";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

import { placeOf, tourStops } from "./tour-stops";

const CARD = { width: 324, height: 190, gap: 18, edge: 12 };

interface Places {
  spot: { left: number; top: number; width: number; height: number };
  card: { left: number; top: number };
}

function place(rect: DOMRect): Places {
  const { innerWidth: wide, innerHeight: high } = window;
  const spot = {
    left: Math.max(4, rect.left - 6),
    top: Math.max(4, rect.top - 6),
    width: Math.min(rect.width + 12, wide - 8),
    height: Math.min(rect.height + 12, high - 8),
  };
  const beside = rect.right < wide * 0.3;
  const under = rect.bottom + CARD.gap + CARD.height < high;
  const left = beside ? rect.right + 20 : Math.min(rect.left + 40, rect.right - CARD.width - 6);
  const top = beside
    ? rect.top
    : under
      ? rect.bottom + CARD.gap
      : rect.top > CARD.height + CARD.gap
        ? rect.top - CARD.height - CARD.gap + 30
        : high - CARD.height;
  return {
    spot,
    card: {
      left: Math.max(CARD.edge, Math.min(left, wide - CARD.width - CARD.edge)),
      top: Math.max(CARD.edge, Math.min(top, high - CARD.height)),
    },
  };
}

export function Tour() {
  const { pipeline } = usePipeline();
  const box = useRef<HTMLDivElement>(null);
  const [stops] = useState(() => tourStops(pipeline).filter((stop) => placeOf(stop)));
  const [at, setAt] = useState(0);
  const [places, setPlaces] = useState<Places | null>(null);
  const stop = stops[at];
  const last = at === stops.length - 1;

  const end = useCallback(() => {
    sessionStore.set((session) => ({ ...session, tourSeen: true }));
    closeOverlay();
  }, []);
  useFocusTrap(box, end);

  useLayoutEffect(() => {
    if (!stop) return;
    document.querySelector(`.ledger ${stop.target}`)?.scrollIntoView({ block: "nearest" });
    const measure = () => {
      const rect = placeOf(stop);
      if (rect) setPlaces(place(rect));
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [stop]);

  return (
    <>
      <div className="trb" onClick={end} />
      {places && stop ? <div className="trv" style={places.spot} /> : null}
      <div
        className="trc"
        role="dialog"
        aria-modal="true"
        aria-label="Tour"
        ref={box}
        style={places?.card ?? { left: CARD.edge, top: CARD.edge }}
      >
        <div aria-live="polite">
          <b>{stop?.title ?? "Open Home first"}</b>
          <p>{stop?.text ?? "The tour points at the parts of your Home page."}</p>
        </div>
        <div className="f1">
          <span className="dts" role="img" aria-label={`Step ${at + 1} of ${stops.length || 1}`}>
            {stops.map((entry, index) => (
              <i key={entry.target} className={index === at ? "on" : ""} />
            ))}
          </span>
          <span className="sp" />
          {at > 0 ? (
            <Button small look="quiet" onClick={() => setAt(at - 1)}>
              Back
            </Button>
          ) : (
            <Button small look="quiet" onClick={end}>
              Skip
            </Button>
          )}
          <Button
            small
            look="primary"
            data-autofocus
            onClick={last || !stop ? end : () => setAt(at + 1)}
          >
            {last || !stop ? "Start" : "Next"}
          </Button>
        </div>
      </div>
    </>
  );
}
