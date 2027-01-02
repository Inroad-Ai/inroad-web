const DELAYS = ["", "[animation-delay:160ms]", "[animation-delay:320ms]"];

/** Three dots that move in turn while an answer is being worked out. Decorative: the words
 * beside them say what is happening. */
export function TypingDots() {
  return (
    <span aria-hidden className="inline-flex items-center gap-1">
      {DELAYS.map((delay) => (
        <span
          key={delay}
          className={`h-1.5 w-1.5 animate-typing-dot rounded-full bg-accent ${delay}`}
        />
      ))}
    </span>
  );
}
