"use client";

import { useState } from "react";

import { MONOGRAM_FACE, MONOGRAM_SIZES, monogramFill, type MonogramSize } from "./monogram";

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

/** A person's picture, or their initials on their monogram colour. Decorative: the
 * name always sits next to it in text. */
export function Avatar({
  name,
  size = "md",
  src,
}: {
  name: string;
  size?: MonogramSize;
  src?: string | null;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (src && failed !== src) {
    return (
      // Provider pictures: the API only stores GitHub and Gravatar addresses.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full object-cover shadow-nest ${MONOGRAM_SIZES[size]}`}
        onError={() => setFailed(src)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`${MONOGRAM_FACE} rounded-full ${monogramFill(name)} ${MONOGRAM_SIZES[size]}`}
    >
      <span className="relative">{initialsOf(name) || "?"}</span>
    </span>
  );
}
