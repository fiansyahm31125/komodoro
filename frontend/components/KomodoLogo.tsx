export function KomodoLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Body & curved tail forming the K spine and lower leg */}
      <path
        d="M12 10C10.5 10 9 11.2 9 13V35C9 36.7 10.3 38 12 38C13.7 38 15 36.7 15 35V28.5L26.5 37.2C27.8 38.2 29.7 37.9 30.7 36.6C31.7 35.3 31.4 33.4 30.1 32.4L20.8 25.4L29.8 18.2C31.4 17 33.5 16.5 35.5 16.8L38.2 17.2C39.8 17.4 41.2 16.2 41.2 14.6C41.2 13.4 40.4 12.3 39.2 12L35.2 11C31.8 10.1 28.1 10.9 25.4 13.1L15 21.5V13C15 11.2 13.5 10 12 10Z"
        fill="currentColor"
      />
      {/* Komodo dorsal crest bumps */}
      <circle cx="17.5" cy="14" r="1.6" fill="currentColor" />
      <circle cx="21.5" cy="11.8" r="1.6" fill="currentColor" />
      <circle cx="26" cy="10.4" r="1.6" fill="currentColor" />
      {/* Eye */}
      <circle cx="35.8" cy="13.5" r="1.3" fill="#A5F2D0" />
      {/* Forked tongue */}
      <path
        d="M40.8 15.2L44.5 15.8M44.5 15.8L46.5 14.4M44.5 15.8L46.3 17.3"
        stroke="#FF7A45"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
