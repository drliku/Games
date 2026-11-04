/** Animated miniature laboratory behind the main menu. Pure SVG + CSS animation. */
export default function LabBackground() {
  const bubbles = [0, 1, 2, 3, 4, 5];
  return (
    <svg className="lab-bg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <pattern id="wallTiles" width="60" height="40" patternUnits="userSpaceOnUse">
          <rect width="60" height="40" fill="var(--wall)" />
          <rect x="2" y="2" width="56" height="36" rx="5" fill="var(--wall-tile)" />
        </pattern>
        <linearGradient id="benchTop" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--bench-top)" /><stop offset="1" stopColor="var(--bench)" />
        </linearGradient>
        <clipPath id="flaskClip"><path d="M-40 60 L-12 0 V-50 H12 V0 L40 60 Q42 70 32 70 H-32 Q-42 70 -40 60Z" /></clipPath>
        <clipPath id="beakerClip"><rect x="-34" y="-60" width="68" height="90" rx="8" /></clipPath>
      </defs>
      <rect width="1200" height="700" fill="url(#wallTiles)" />
      {/* window light */}
      <path d="M760 0 L1000 0 L1200 480 L880 480Z" fill="var(--sunbeam)" className="sunbeam" />

      {/* shelf with jars */}
      <g transform="translate(70 170)">
        <rect x="0" y="80" width="420" height="16" rx="6" fill="var(--bench)" />
        <rect x="10" y="96" width="14" height="40" fill="var(--bench-leg)" />
        <rect x="396" y="96" width="14" height="40" fill="var(--bench-leg)" />
        {[{ x: 30, c: 'var(--lilac)', h: 60 }, { x: 110, c: 'var(--leaf)', h: 44 }, { x: 180, c: 'var(--coral)', h: 70 }, { x: 270, c: 'var(--sky)', h: 52 }, { x: 340, c: 'var(--sun)', h: 38 }].map((j, i) => (
          <g key={i} transform={`translate(${j.x} ${80 - j.h})`}>
            <rect width="54" height={j.h} rx="10" fill="var(--glass)" stroke="var(--ink)" strokeWidth="3" />
            <rect x="5" y={j.h * 0.4} width="44" height={j.h * 0.6 - 5} rx="7" fill={j.c} />
            <rect x="8" y="-8" width="38" height="10" rx="4" fill="var(--ink)" />
            <rect x="10" y="10" width="6" height={j.h * 0.5} rx="3" fill="rgba(255,255,255,.6)" />
          </g>
        ))}
      </g>

      {/* clock-like gauge with spinning gear */}
      <g transform="translate(600 150)">
        <g className="gear-spin">
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="-8" y="-58" width="16" height="20" rx="4" fill="var(--ink-soft)" transform={`rotate(${i * 36})`} />
          ))}
          <circle r="44" fill="var(--ink-soft)" />
          <circle r="16" fill="var(--wall-tile)" />
        </g>
        <g transform="translate(70 50)"><g className="gear-spin rev">
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x="-6" y="-36" width="12" height="14" rx="3" fill="var(--coral)" transform={`rotate(${i * 45})`} />
          ))}
          <circle r="26" fill="var(--coral)" />
          <circle r="9" fill="var(--wall-tile)" />
        </g></g>
      </g>

      {/* pendulum */}
      <g transform="translate(980 40)">
        <rect x="-60" y="-6" width="120" height="14" rx="6" fill="var(--ink)" />
        <g className="pendulum">
          <line x1="0" y1="0" x2="0" y2="230" stroke="var(--ink)" strokeWidth="3" />
          <circle cy="240" r="22" fill="url(#steelBg)" stroke="var(--ink)" strokeWidth="3" />
          <circle cx="-7" cy="233" r="6" fill="rgba(255,255,255,.7)" />
        </g>
        <radialGradient id="steelBg" cx="0.35" cy="0.3"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#8b98a8" /></radialGradient>
      </g>

      {/* bench */}
      <rect x="-20" y="520" width="1240" height="40" rx="10" fill="url(#benchTop)" />
      <rect x="-20" y="556" width="1240" height="160" fill="var(--bench-front)" />

      {/* flask on burner, bubbling */}
      <g transform="translate(260 448)">
        <rect x="-26" y="70" width="52" height="8" rx="3" fill="var(--ink)" />
        <path d="M-10 78 Q0 62 10 78" fill="var(--sky)" className="flame" />
        <g clipPath="url(#flaskClip)">
          <rect x="-50" y="10" width="100" height="70" fill="var(--leaf)" className="liquid" />
          {bubbles.map((b) => (
            <circle key={b} cx={-22 + b * 9} cy="60" r={3 + (b % 3)} fill="rgba(255,255,255,.75)" className="bubble" style={{ animationDelay: `${b * 0.45}s` }} />
          ))}
        </g>
        <path d="M-40 60 L-12 0 V-50 H12 V0 L40 60 Q42 70 32 70 H-32 Q-42 70 -40 60Z" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
        <rect x="-16" y="-58" width="32" height="10" rx="4" fill="var(--ink)" />
        {[0, 1, 2].map((s) => <circle key={s} cx={4 * s - 4} cy="-70" r={6 + s * 2} fill="var(--steam)" className="steam" style={{ animationDelay: `${s * 0.9}s` }} />)}
      </g>

      {/* beaker with stirring vortex */}
      <g transform="translate(420 470)">
        <g clipPath="url(#beakerClip)">
          <rect x="-40" y="-20" width="80" height="60" fill="var(--lilac)" />
          <path d="M-34 -20 Q0 -6 34 -20" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="4" className="slosh" />
        </g>
        <rect x="-34" y="-60" width="68" height="90" rx="8" fill="none" stroke="var(--ink)" strokeWidth="4" />
        <line x1="-20" y1="-36" x2="-8" y2="-36" stroke="var(--ink)" strokeWidth="2.5" />
        <line x1="-20" y1="-18" x2="-12" y2="-18" stroke="var(--ink)" strokeWidth="2.5" />
        <line x1="10" y1="-90" x2="-4" y2="20" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" className="rod" />
      </g>

      {/* laser bouncing between two little mirrors */}
      <g transform="translate(720 460)">
        <rect x="-20" y="30" width="44" height="26" rx="7" fill="var(--ink)" />
        <polyline points="24,43 140,43 140,-40 240,-40" fill="none" stroke="var(--beam)" strokeWidth="3.5" strokeLinecap="round" className="mini-beam" />
        <rect x="128" y="36" width="24" height="7" rx="3" fill="#dcecff" stroke="var(--ink)" strokeWidth="2.5" transform="rotate(-45 140 43)" />
        <rect x="128" y="-44" width="24" height="7" rx="3" fill="#dcecff" stroke="var(--ink)" strokeWidth="2.5" transform="rotate(-45 140 -40)" />
        <path d="M240 -56 L254 -40 L240 -22 L226 -40 Z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" className="mini-crystal" />
        <rect x="120" y="44" width="40" height="16" rx="4" fill="var(--ink-soft)" />
      </g>

      {/* bulb on a stand, flickering on */}
      <g transform="translate(1080 430)">
        <circle cy="-10" r="60" fill="var(--sun)" opacity="0.25" className="bulb-pulse" />
        <circle cy="-10" r="26" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3.5" />
        <rect x="-12" y="14" width="24" height="20" rx="4" fill="#c9d3de" stroke="var(--ink)" strokeWidth="3" />
        <rect x="-4" y="34" width="8" height="56" fill="var(--ink)" />
        <rect x="-40" y="86" width="80" height="10" rx="5" fill="var(--ink)" />
      </g>

      {/* drifting motes */}
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={(i * 97) % 1200} cy={120 + ((i * 53) % 360)} r={2 + (i % 3)} fill="var(--mote)" className="mote" style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />
      ))}
    </svg>
  );
}
