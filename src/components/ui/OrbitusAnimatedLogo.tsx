export function OrbitusAnimatedLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" className={className}>
      <defs>
        <linearGradient id="cometTailGrad" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
          <stop offset="40%" stopColor="currentColor" stopOpacity="0.4" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <style>
          {`
            @keyframes orbitClockwise {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            .orbit-runner {
              transform-origin: 250px 250px;
              animation: orbitClockwise 2.286s linear infinite;
            }
          `}
        </style>
      </defs>

      {/* Orbit Guide Track (R = 120px) */}
      <circle cx="250" cy="250" r="120"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.15"
              strokeWidth="4" />

      {/* Rotating Carrier */}
      <g className="orbit-runner">
        <g>
          <path d="M 181.18 152.01 A 120 120 0 0 1 250 130" fill="none" stroke="url(#cometTailGrad)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="250" cy="130" r="9" fill="currentColor" />
        </g>
        <g>
          <path d="M 347.99 181.18 A 120 120 0 0 1 370 250" fill="none" stroke="url(#cometTailGrad)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="370" cy="250" r="9" fill="currentColor" />
        </g>
        <g>
          <path d="M 318.82 347.99 A 120 120 0 0 1 250 370" fill="none" stroke="url(#cometTailGrad)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="250" cy="370" r="9" fill="currentColor" />
        </g>
        <g>
          <path d="M 152.01 318.82 A 120 120 0 0 1 130 250" fill="none" stroke="url(#cometTailGrad)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="130" cy="250" r="9" fill="currentColor" />
        </g>
      </g>

      <circle cx="250" cy="250" r="4" fill="currentColor" />
    </svg>
  );
}
