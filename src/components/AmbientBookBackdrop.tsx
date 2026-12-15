import React from 'react';

const DIGITAL_MOTES = [
  { left: '6%', top: '78%', size: 6, dur: '15s', delay: '0s' },
  { left: '15%', top: '42%', size: 5, dur: '18s', delay: '2.5s' },
  { left: '24%', top: '86%', size: 5, dur: '14s', delay: '5s' },
  { left: '36%', top: '65%', size: 4, dur: '19s', delay: '1.2s' },
  { left: '50%', top: '88%', size: 5, dur: '16s', delay: '4s' },
  { left: '66%', top: '72%', size: 5, dur: '17s', delay: '0.8s' },
  { left: '78%', top: '84%', size: 6, dur: '15s', delay: '3.2s' },
  { left: '85%', top: '46%', size: 4, dur: '20s', delay: '6s' },
  { left: '92%', top: '74%', size: 5, dur: '16s', delay: '1.8s' },
  { left: '9%', top: '24%', size: 4, dur: '21s', delay: '7s' },
  { left: '88%', top: '22%', size: 5, dur: '18s', delay: '4.5s' },
];

/**
 * Global ambient animated background layer rendered across all pages:
 * - Digital knowledge network & circuit constellations (digitalization)
 * - Physics/science orbital atom & academic cap motifs (education)
 * - Open digital book silhouette & floating golden pixel motes
 */
export const AmbientBookBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden select-none"
    >
      {/* Top-Left: Digital Knowledge Network / Circuit Constellation */}
      <svg
        viewBox="0 0 360 300"
        style={{
          ['--drift-dur' as string]: '22s',
          ['--drift-delay' as string]: '0s',
        }}
        className="animate-motif-drift absolute -left-8 top-12 h-[240px] w-[290px] text-[#C59B27] opacity-[0.09] sm:h-[300px] sm:w-[360px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Circuit / neural connections */}
        <path
          d="M28 54 L96 54 L134 92 L212 92 L254 50"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M52 146 L112 146 L146 112 L204 170 L282 170"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeDasharray="4 4"
        />
        <path
          d="M96 54 L112 146 M134 92 L146 112 M212 92 L204 170 M146 112 L94 226 L180 226"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity="0.75"
        />
        {/* Digital nodes */}
        {[
          [28, 54, 4.5],
          [96, 54, 5.5],
          [134, 92, 6],
          [212, 92, 5.5],
          [254, 50, 4],
          [52, 146, 4.5],
          [112, 146, 5],
          [146, 112, 6.5],
          [204, 170, 5.5],
          [282, 170, 4],
          [94, 226, 4.5],
          [180, 226, 5],
        ].map(([cx, cy, r], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.3" />
            <circle cx={cx} cy={cy} r={2} fill="currentColor" />
          </g>
        ))}
        {/* Subtle binary / code brackets */}
        <path d="M236 122 L226 132 L236 142" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M254 122 L264 132 L254 142" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M248 119 L242 145" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>

      {/* Bottom-Right: Science / Physics Orbital Atom & Digital Microchip */}
      <svg
        viewBox="0 0 320 320"
        style={{
          ['--drift-dur' as string]: '24s',
          ['--drift-delay' as string]: '2s',
        }}
        className="animate-motif-drift absolute -bottom-10 -right-10 h-[250px] w-[250px] text-[#C59B27] opacity-[0.09] sm:h-[330px] sm:w-[330px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Physics / Education Atom Orbits */}
        <ellipse
          cx="175"
          cy="175"
          rx="105"
          ry="40"
          transform="rotate(-28 175 175)"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <ellipse
          cx="175"
          cy="175"
          rx="105"
          ry="40"
          transform="rotate(32 175 175)"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <ellipse
          cx="175"
          cy="175"
          rx="105"
          ry="40"
          transform="rotate(90 175 175)"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />
        {/* Central microchip / nucleus */}
        <rect
          x="161"
          y="161"
          width="28"
          height="28"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <circle cx="175" cy="175" r="4" fill="currentColor" />
        {/* Orbiting electron / data nodes */}
        <circle cx="94" cy="132" r="4.5" fill="currentColor" />
        <circle cx="258" cy="214" r="4.5" fill="currentColor" />
        <circle cx="175" cy="70" r="4" fill="currentColor" />
        {/* Subtle circuit leads */}
        <path
          d="M52 246 L96 246 L118 224 M74 274 L126 274 L144 256"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="52" cy="246" r="3.5" fill="currentColor" />
        <circle cx="74" cy="274" r="3.5" fill="currentColor" />
      </svg>

      {/* Left Peripheral Margin: Academic Graduation Cap (Education) */}
      <svg
        viewBox="0 0 120 96"
        style={{
          ['--drift-dur' as string]: '18s',
          ['--drift-delay' as string]: '1s',
        }}
        className="animate-motif-drift absolute left-[2.5%] top-[56%] hidden h-20 w-24 text-[#C59B27] opacity-[0.1] lg:block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M60 16 L108 38 L60 60 L12 38 Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.08"
        />
        <path
          d="M30 47 V68 C30 75, 90 75, 90 68 V47"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M108 38 V66"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="108" cy="70" r="3.5" fill="currentColor" />
      </svg>

      {/* Right Peripheral Margin: Digital E-Book / Tablet with Signal Nodes */}
      <svg
        viewBox="0 0 120 96"
        style={{
          ['--drift-dur' as string]: '20s',
          ['--drift-delay' as string]: '3.5s',
        }}
        className="animate-motif-drift absolute right-[2.5%] top-[34%] hidden h-20 w-24 text-[#C59B27] opacity-[0.1] lg:block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Open digital book */}
        <path
          d="M60 24 C45 15, 22 15, 12 22 L12 72 C22 65, 45 65, 60 76 C75 65, 98 65, 108 72 L108 22 C98 15, 75 15, 60 24 Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="60" y1="24" x2="60" y2="76" stroke="currentColor" strokeWidth="1.5" />
        {/* Digital signal / circuit lines on pages */}
        <path d="M22 36 H46 L50 40" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M22 48 H42" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M72 36 H96" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M72 48 H88 L94 42" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="50" cy="40" r="2.2" fill="currentColor" />
        <circle cx="94" cy="42" r="2.2" fill="currentColor" />
        {/* Floating digital spark above book */}
        <path d="M60 6 V14 M56 10 H64" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      {/* Floating Golden Digital Pixel / Diamond Motes */}
      {DIGITAL_MOTES.map((m, idx) => (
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
          className="animate-mote absolute rounded-[1.5px] bg-[#C59B27]/50 shadow-[0_0_8px_rgba(197,155,39,0.3)]"
        />
      ))}
    </div>
  );
};
