import React from 'react';

interface SectionDividerProps {
  variant: 'arch-up' | 'wave-down' | 'soft-wave';
  topColor: string;
  bottomColor: string;
  showMedallion?: boolean;
}

/**
 * Sculpted architectural SVG section transition with double-layered depth
 * and a metallic gold hairline crest — zero muddy gradient banding.
 */
export const SectionDivider: React.FC<SectionDividerProps> = ({
  variant,
  topColor,
  bottomColor,
  showMedallion = true,
}) => {
  const gradId = `gold-crest-${variant}-${bottomColor.replace('#', '')}`;

  if (variant === 'arch-up') {
    return (
      <div
        aria-hidden="true"
        style={{ backgroundColor: topColor }}
        className="relative -mb-px w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="block h-[64px] w-full sm:h-[96px]"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C59B27" stopOpacity="0.15" />
              <stop offset="30%" stopColor="#C59B27" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#F2D675" stopOpacity="1" />
              <stop offset="70%" stopColor="#C59B27" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#C59B27" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          {/* Back subtle layered arch for depth */}
          <path
            d="M0,92 Q720,-8 1440,92 L1440,110 L0,110 Z"
            fill={bottomColor}
            fillOpacity="0.22"
          />
          {/* Main sculpted dome arch */}
          <path
            d="M0,104 Q720,10 1440,104 L1440,110 L0,110 Z"
            fill={bottomColor}
          />
          {/* Crisp metallic gold crest following the exact arch */}
          <path
            d="M0,104 Q720,10 1440,104"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="2.5"
          />
        </svg>

        {/* Floating central gold diamond medallion at the apex of the arch */}
        {showMedallion && (
          <div className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 sm:top-[44%]">
            <div className="flex h-7 w-7 rotate-45 items-center justify-center rounded-[5px] border border-[#F2D675] bg-[#16263B] shadow-[0_0_20px_rgba(197,155,39,0.55)] sm:h-8 sm:w-8">
              <div className="h-2.5 w-2.5 rounded-[2px] bg-[#D9B650]" />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'wave-down') {
    return (
      <div
        aria-hidden="true"
        style={{ backgroundColor: topColor }}
        className="relative -mt-px w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="block h-[64px] w-full sm:h-[96px]"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C59B27" stopOpacity="0.15" />
              <stop offset="30%" stopColor="#C59B27" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#F2D675" stopOpacity="1" />
              <stop offset="70%" stopColor="#C59B27" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#C59B27" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          {/* Back translucent ribbon wave */}
          <path
            d="M0,18 Q720,118 1440,18 L1440,110 L0,110 Z"
            fill={bottomColor}
            fillOpacity="0.22"
          />
          {/* Main sweeping concave curve */}
          <path
            d="M0,6 Q720,100 1440,6 L1440,110 L0,110 Z"
            fill={bottomColor}
          />
          {/* Gold crest hairline */}
          <path
            d="M0,6 Q720,100 1440,6"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="2.5"
          />
        </svg>

        {showMedallion && (
          <div className="pointer-events-none absolute bottom-[36%] left-1/2 -translate-x-1/2 translate-y-1/2 sm:bottom-[42%]">
            <div className="flex h-7 w-7 rotate-45 items-center justify-center rounded-[5px] border border-[#C59B27] bg-[#FAF8F5] shadow-[0_4px_16px_rgba(22,38,59,0.2)] sm:h-8 sm:w-8">
              <div className="h-2.5 w-2.5 rounded-[2px] bg-[#C59B27]" />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Soft S-wave between light cream sections
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: topColor }}
      className="relative -mb-px w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="block h-[40px] w-full sm:h-[60px]"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C59B27" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#C59B27" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C59B27" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path
          d="M0,48 C360,8 1080,82 1440,26 L1440,72 L0,72 Z"
          fill={bottomColor}
        />
        <path
          d="M0,48 C360,8 1080,82 1440,26"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
};
