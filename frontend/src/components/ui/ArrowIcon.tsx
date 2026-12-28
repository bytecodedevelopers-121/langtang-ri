/** The long, curved arrow used on buttons. */
export function ArrowIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.12c0 1.05 1.03 2.61 2.08 3.92a19 19 0 0 0 4.8 4.3c1.38.84 3.06 1.65 4.41 1.65M12 21.88c0-1.05 1.03-2.61 2.08-3.92a19 19 0 0 1 4.8-4.3c1.38-.84 3.06-1.65 4.41-1.65M23.29 12H.71" />
    </svg>
  );
}
