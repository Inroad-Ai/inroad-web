export function Skeleton({ className = "" }: { className?: string }) {
  // Tailwind writes rounded-full after the other radii, so it is left off when one is passed in.
  const shape = /(^|\s)!?rounded(-|\s|$)/.test(className) ? "" : "rounded-full";
  return <div aria-hidden="true" className={`animate-shimmer bg-selected ${shape} ${className}`} />;
}
