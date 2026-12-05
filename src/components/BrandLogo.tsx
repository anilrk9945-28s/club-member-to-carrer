interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function BrandLogo({ size = 36, showWordmark = true }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ccRingGrad" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b8a78" />
            <stop offset="55%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#fbcfe8" />
          </linearGradient>
          <radialGradient id="ccInnerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0b8a78" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#011411" stopOpacity="0.95" />
          </radialGradient>
        </defs>
        <circle cx="22" cy="22" r="20" fill="url(#ccInnerGlow)" stroke="url(#ccRingGrad)" strokeWidth="2.2" />
        {/* Interconnected nodes representing students, talents, and clubs */}
        <path
          d="M15 16L29 14.5M15 16L21.5 29.5M29 14.5L21.5 29.5M15 16L11.5 24.5M29 14.5L32.5 24"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="15" cy="16" r="3.4" fill="#fbcfe8" />
        <circle cx="29" cy="14.5" r="3.2" fill="#38bdf8" />
        <circle cx="21.5" cy="29.5" r="3.6" fill="#0b8a78" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="11.5" cy="24.5" r="2" fill="rgba(255,255,255,0.85)" />
        <circle cx="32.5" cy="24" r="2" fill="rgba(255,255,255,0.85)" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          Club Connect
        </span>
      )}
    </span>
  );
}
