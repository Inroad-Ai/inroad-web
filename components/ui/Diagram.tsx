"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

import { Skeleton } from "./Skeleton";

/** Mermaid mixes its own shades, so it needs real colours, not CSS variables. */
function color(name: string): string {
  const [r, g, b] = getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${name}`)
    .trim()
    .split(/\s+/);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Mermaid code drawn as an image, so nothing inside it can run or reach the page. */
export function Diagram({
  code,
  label,
  alt,
  fallback,
}: {
  code: string;
  /** Names the area that scrolls. */
  label: string;
  alt: string;
  /** Shown when the drawing fails. */
  fallback: ReactNode;
}) {
  const id = `diagram${useId().replace(/\W/g, "")}`;
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          suppressErrorRendering: true,
          flowchart: { useMaxWidth: false },
          theme: "base",
          themeVariables: {
            // The page's own font does not load inside an image.
            fontFamily: "system-ui, sans-serif",
            fontSize: "14px",
            primaryColor: color("accent-subtle"),
            primaryBorderColor: color("accent-line"),
            primaryTextColor: color("ink"),
            lineColor: color("ink-muted"),
            edgeLabelBackground: color("surface"),
          },
        });
        const { svg } = await mermaid.render(id, code);
        if (current) setSrc(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      } catch {
        // The words under the picture still say what it shows.
        if (current) setFailed(true);
      }
    })();
    return () => {
      current = false;
    };
  }, [code, id]);

  if (failed) return fallback;
  if (!src) return <Skeleton className="h-chart rounded-card" />;
  return (
    // Focusable so the keyboard can scroll a wide drawing.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div role="group" aria-label={label} tabIndex={0} className="overflow-x-auto">
      {/* eslint-disable-next-line @next/next/no-img-element -- a data URI has nothing for next/image to resize */}
      <img
        src={src}
        alt={alt}
        className="mx-auto h-auto max-w-full"
        // Shrunk further than this, the words are too small to read: it scrolls instead.
        onLoad={(e) => {
          e.currentTarget.style.minWidth = `${e.currentTarget.naturalWidth * 0.85}px`;
        }}
      />
    </div>
  );
}
