/** Two chain links that open into each other, joined by a flow line. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none" strokeWidth="3" strokeLinecap="round">
      <path d="M17 9.5h-6.5a6.5 6.5 0 0 0 0 13H14" stroke="#fff" /><path d="M15 22.5h6.5a6.5 6.5 0 0 0 0-13H18" stroke="#4cc3d1" /><path d="M11.500 16h9" stroke="#4cc3d1" />
    </svg>
  );
}
