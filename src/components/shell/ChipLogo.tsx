/** ChipFlow mark: a chip outline with a coral die and eight pins. Original artwork. */
export function ChipLogo({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true" className={className}>
      <rect x="6" y="6" width="14" height="14" rx="3" stroke="#e0583e" strokeWidth="1.7" />
      <rect x="10" y="10" width="6" height="6" rx="1" fill="#e0583e" />
      <path
        d="M10 2v4M16 2v4M10 20v4M16 20v4M2 10h4M2 16h4M20 10h4M20 16h4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
