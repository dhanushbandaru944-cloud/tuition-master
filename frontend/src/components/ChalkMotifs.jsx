/* Subtle hand-drawn SVG classroom motifs for the chalk tray & slate headers */

export function ChalkDusterIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="8" width="18" height="5" rx="1.5" />
      <path d="M4 13v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
      <path d="M8 13v4M12 13v4M16 13v4" opacity="0.65" />
    </svg>
  );
}

export function ChalkSticksIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 19l11-11 3 3-11 11H4v-3z" />
      <path d="M13 10l3 3" />
      <path d="M18 19h3" stroke="#D4AF37" />
    </svg>
  );
}

export function ChalkUnderline({ className = 'w-28 h-2' }) {
  return (
    <svg
      viewBox="0 0 120 10"
      fill="none"
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M2 6.5C32 3.2 74 2.5 118 6"
        stroke="#D4AF37"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M12 8.2C44 6.5 82 6.2 108 7.8"
        stroke="#F4F1E6"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  );
}
