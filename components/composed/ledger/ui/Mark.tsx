/** The InRoad mark. */
export function Mark({ size }: { size?: number }) {
  const glyph = size ? size * 0.55 : 15;
  return (
    <span
      className="mark"
      style={size ? { width: size, height: size, borderRadius: size * 0.3 } : undefined}
    >
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M3 12V7a4 4 0 0 1 8 0v5M7 12V8.5" />
      </svg>
    </span>
  );
}
