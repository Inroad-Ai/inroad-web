export type ProvenanceKind =
  "verified" | "public" | "signal" | "inferred" | "compared" | "told" | "connected" | "unknown";

const MARKS: Record<ProvenanceKind, { label: string; dot: string; text: string; wash: string }> = {
  verified: {
    label: "Verified",
    dot: "bg-success",
    text: "text-success",
    wash: "bg-success-subtle",
  },
  public: {
    label: "Public source",
    dot: "bg-signal-teal",
    text: "text-signal-teal",
    wash: "bg-signal-teal-subtle",
  },
  signal: {
    label: "Possible signal",
    dot: "bg-warning",
    text: "text-warning",
    wash: "bg-warning-subtle",
  },
  inferred: {
    label: "Inferred by Introlee",
    dot: "bg-violet",
    text: "text-violet",
    wash: "bg-violet-subtle",
  },
  compared: {
    label: "Compared with your profile",
    dot: "bg-blue",
    text: "text-blue",
    wash: "bg-blue-subtle",
  },
  told: { label: "You told us", dot: "bg-blue", text: "text-blue", wash: "bg-blue-subtle" },
  connected: {
    label: "Connected account",
    dot: "bg-blue",
    text: "text-blue",
    wash: "bg-blue-subtle",
  },
  unknown: { label: "Unknown", dot: "bg-ink-faint", text: "text-ink-faint", wash: "bg-ink/5" },
};

/** A source mark: always a dot plus text, never colour alone. */
export function Provenance({ kind, label }: { kind: ProvenanceKind; label?: string }) {
  const mark = MARKS[kind];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-sans-medium ${mark.wash} ${mark.text}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${mark.dot}`} />
      {label ?? mark.label}
    </span>
  );
}
