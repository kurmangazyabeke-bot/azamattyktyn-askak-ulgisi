import React from 'react';

interface KazakhOrnamentProps {
  className?: string;
  compact?: boolean;
}

/**
 * Refined gold Kazakh ornamental divider inspired by the official book cover motif.
 */
export const KazakhOrnament: React.FC<KazakhOrnamentProps> = ({
  className = '',
  compact = false,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 ${className}`}
    >
      <span
        className={`h-[1.5px] bg-gradient-to-r from-transparent to-[#C59B27] ${
          compact ? 'w-14 sm:w-20' : 'w-20 sm:w-36'
        }`}
      />
      <svg
        viewBox="0 0 120 36"
        className={`${compact ? 'h-5 w-16' : 'h-7 w-24'} shrink-0 text-[#C59B27]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Central diamond */}
        <path
          d="M60 4L69 18L60 32L51 18L60 4Z"
          stroke="currentColor"
          strokeWidth="2.2"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <circle cx="60" cy="18" r="2.6" fill="currentColor" />
        {/* Left ram-horn scroll (қошқар мүйіз) */}
        <path
          d="M50 18C43 10 34 9 29 14C25 18 28 24 34 23C38 22 40 18 37 15"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M50 18C43 26 34 27 29 22C25 18 28 12 34 13"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M27 18C21 13 14 14 11 18C14 22 21 23 27 18Z"
          stroke="currentColor"
          strokeWidth="1.9"
          fill="currentColor"
          fillOpacity="0.18"
        />
        {/* Right ram-horn scroll (mirrored) */}
        <path
          d="M70 18C77 10 86 9 91 14C95 18 92 24 86 23C82 22 80 18 83 15"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M70 18C77 26 86 27 91 22C95 18 92 12 86 13"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M93 18C99 13 106 14 109 18C106 22 99 23 93 18Z"
          stroke="currentColor"
          strokeWidth="1.9"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
      <span
        className={`h-[1.5px] bg-gradient-to-l from-transparent to-[#C59B27] ${
          compact ? 'w-14 sm:w-20' : 'w-20 sm:w-36'
        }`}
      />
    </div>
  );
};
