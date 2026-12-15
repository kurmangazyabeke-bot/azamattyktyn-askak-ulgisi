import React from 'react';

const GOLD_MOTES = [
  { left: '6%', top: '78%', size: 7, dur: '15s', delay: '0s' },
  { left: '14%', top: '42%', size: 5, dur: '18s', delay: '2.5s' },
  { left: '22%', top: '86%', size: 6, dur: '14s', delay: '5s' },
  { left: '34%', top: '65%', size: 4, dur: '19s', delay: '1.2s' },
  { left: '48%', top: '88%', size: 5, dur: '16s', delay: '4s' },
  { left: '64%', top: '72%', size: 6, dur: '17s', delay: '0.8s' },
  { left: '76%', top: '84%', size: 7, dur: '15s', delay: '3.2s' },
  { left: '84%', top: '48%', size: 5, dur: '20s', delay: '6s' },
  { left: '92%', top: '75%', size: 6, dur: '16s', delay: '1.8s' },
  { left: '9%', top: '24%', size: 5, dur: '21s', delay: '7s' },
  { left: '88%', top: '22%', size: 6, dur: '18s', delay: '4.5s' },
];

/**
 * Global ambient animated background layer rendered behind every page:
 * - Slowly rotating Kazakh ornamental gold filigree rosettes
 * - Gently drifting literary motifs (open book & calligraphy nib silhouettes)
 * - Floating golden diamond dust motes & warm light halos
 */
export const AmbientBookBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden select-none"
    >
      {/* Warm ambient breathing halos */}
      <div className="animate-glow-pulse absolute -left-32 top-[12%] h-[420px] w-[420px] rounded-full bg-[#C59B27]/[0.06] blur-3xl" />
      <div className="animate-glow-pulse absolute -right-32 bottom-[10%] h-[460px] w-[460px] rounded-full bg-[#16263B]/[0.05] blur-3xl" />

      {/* Top-Left Slowly Rotating Kazakh Ornamental Rosette */}
      <svg
        viewBox="0 0 240 240"
        className="animate-ornament-cw absolute -left-24 -top-24 h-[340px] w-[340px] text-[#C59B27] opacity-[0.07] sm:h-[440px] sm:w-[440px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="82" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="120" cy="120" r="46" stroke="currentColor" strokeWidth="1" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            <path
              d="M120 16 C132 36, 132 56, 120 74 C108 56, 108 36, 120 16 Z"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <path
              d="M120 42 C128 38, 136 44, 133 52 C130 58, 122 57, 120 52"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M120 42 C112 38, 104 44, 107 52 C110 58, 118 57, 120 52"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path
          d="M120 96 L144 120 L120 144 L96 120 Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>

      {/* Bottom-Right Counter-Rotating Kazakh Ornamental Rosette */}
      <svg
        viewBox="0 0 240 240"
        className="animate-ornament-ccw absolute -bottom-28 -right-28 h-[360px] w-[360px] text-[#C59B27] opacity-[0.07] sm:h-[480px] sm:w-[480px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="120" cy="120" r="110" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
        <circle cx="120" cy="120" r="78" stroke="currentColor" strokeWidth="1.2" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg} 120 120)`}
            d="M120 22 L127 48 L120 68 L113 48 Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        ))}
        <circle cx="120" cy="120" r="24" stroke="currentColor" strokeWidth="1.3" />
      </svg>

      {/* Peripheral Drifting Open-Book Silhouette (Left Margin) */}
      <svg
        viewBox="0 0 120 90"
        style={{
          ['--drift-dur' as string]: '18s',
          ['--drift-delay' as string]: '0s',
        }}
        className="animate-motif-drift absolute left-[3%] top-[54%] hidden h-20 w-24 text-[#C59B27] opacity-[0.09] lg:block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M60 22 C44 12, 20 12, 8 20 L8 72 C20 64, 44 64, 60 76 C76 64, 100 64, 112 72 L112 20 C100 12, 76 12, 60 22 Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="60" y1="22" x2="60" y2="76" stroke="currentColor" strokeWidth="1.6" />
        <path d="M20 34 Q38 30 50 36" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M20 46 Q38 42 50 48" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M70 36 Q82 30 100 34" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M70 48 Q82 42 100 46" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>

      {/* Peripheral Drifting Fountain-Pen / Feather Quill Silhouette (Right Margin) */}
      <svg
        viewBox="0 0 100 100"
        style={{
          ['--drift-dur' as string]: '21s',
          ['--drift-delay' as string]: '3s',
        }}
        className="animate-motif-drift absolute right-[3%] top-[34%] hidden h-20 w-20 text-[#C59B27] opacity-[0.09] lg:block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M84 14 C62 18, 40 34, 24 62 L18 82 L38 76 C66 60, 82 38, 84 14 Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M18 82 L64 36" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M14 86 Q28 84 42 88" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>

      {/* Floating Golden Diamond Dust Motes */}
      {GOLD_MOTES.map((m, idx) => (
        <span
          key={idx}
          style={{
            left: m.left,
            top: m.top,
            width: `${m.size}px`,
            height: `${m.size}px`,
            ['--mote-dur' as string]: m.dur,
            ['--mote-delay' as string]: m.delay,
          }}
          className="animate-mote absolute rounded-[1.5px] bg-[#C59B27]/55 shadow-[0_0_8px_rgba(197,155,39,0.35)]"
        />
      ))}
    </div>
  );
};
