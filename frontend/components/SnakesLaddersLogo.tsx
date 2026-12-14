export function SnakesLaddersLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Tilted ladder */}
      <path
        d="M8.5 26.5L15.5 6.5M14.5 26.5L21.5 6.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M10.2 21.5H16.2M12 16.5H18M13.8 11.5H19.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Winding snake */}
      <path
        d="M23.5 7.5C27 9.5 27 13.5 22.5 15.5C18 17.5 18.5 21.5 23 23.5C25.5 24.6 26.5 26 25 27"
        stroke="#FF7A45"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <circle cx="22.8" cy="7.5" r="2.7" fill="#FF7A45" />
      <circle cx="22" cy="7" r="0.8" fill="#181C1A" />
      {/* Tiny forked tongue */}
      <path
        d="M20.2 7.8L18 8.3M18 8.3L17 7.3M18 8.3L17.2 9.4"
        stroke="#BA1A1A"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
