export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`animate-shimmer rounded-full bg-selected ${className}`} />
  );
}
