/**
 * Line illustrations for the "What happens next" cards: original drawings in
 * the brand palette, one per step. Decorative (the card title says it all),
 * inline so there's no image request.
 */
const INK = "var(--navy-900)";
const ACCENT = "var(--teal-600)";
const TINT = "var(--teal-100)";
const PAPER = "var(--white)";
const MUTED = "var(--line)";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 130" width="200" height="130" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** Step 1: the age picker, one answer chosen. */
export function AgeArt() {
  const cells = [
    [42, 30],
    [82, 30],
    [122, 30],
    [42, 62],
    [82, 62],
    [122, 62],
  ];
  return (
    <Frame>
      <rect x="28" y="12" width="144" height="106" rx="12" fill={PAPER} stroke={INK} strokeWidth="3" />
      {cells.map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="34"
          height="24"
          rx="6"
          fill={i === 4 ? ACCENT : PAPER}
          stroke={i === 4 ? ACCENT : INK}
          strokeWidth="2.5"
        />
      ))}
      <path d="m92 74 5 5 9-10" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="42" y="96" width="60" height="6" rx="3" fill={MUTED} />
    </Frame>
  );
}

/** Step 2: a phone with a location pin and the ZIP field. */
export function ZipArt() {
  return (
    <Frame>
      <rect x="66" y="6" width="68" height="118" rx="12" fill={PAPER} stroke={INK} strokeWidth="3" />
      <rect x="90" y="13" width="20" height="4" rx="2" fill={INK} />
      <circle cx="100" cy="50" r="22" fill={TINT} />
      <path d="M100 34a11 11 0 0 1 11 11c0 9-11 19-11 19S89 54 89 45a11 11 0 0 1 11-11Z" fill={ACCENT} />
      <circle cx="100" cy="45" r="4" fill={PAPER} />
      <rect x="76" y="82" width="48" height="16" rx="5" fill={PAPER} stroke={ACCENT} strokeWidth="2.5" />
      <rect x="82" y="88" width="24" height="4" rx="2" fill={INK} />
      <rect x="76" y="104" width="48" height="10" rx="5" fill={ACCENT} />
      <path d="m136 30 10-6m-10 18h12" stroke={MUTED} strokeWidth="3" strokeLinecap="round" />
    </Frame>
  );
}

/** Step 3: your options side by side, with a check on the one that fits. */
export function OptionsArt() {
  return (
    <Frame>
      <rect x="38" y="12" width="112" height="106" rx="12" fill={PAPER} stroke={INK} strokeWidth="3" />
      {[28, 58, 88].map((y, i) => (
        <g key={y}>
          <rect
            x="50"
            y={y}
            width="88"
            height="22"
            rx="6"
            fill={i === 1 ? TINT : PAPER}
            stroke={i === 1 ? ACCENT : MUTED}
            strokeWidth="2.5"
          />
          <rect x="58" y={y + 6} width="36" height="4" rx="2" fill={INK} />
          <rect x="58" y={y + 13} width="24" height="3" rx="1.5" fill={MUTED} />
          <rect x="112" y={y + 7} width="18" height="8" rx="4" fill={i === 1 ? ACCENT : MUTED} />
        </g>
      ))}
      <circle cx="150" cy="16" r="13" fill={ACCENT} />
      <path d="m144 16 4 4 8-8" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}

/** Choose what fits: the chosen option, carried on to the insurer. */
export function ChooseArt() {
  return (
    <Frame>
      <rect x="30" y="16" width="104" height="98" rx="12" fill={PAPER} stroke={INK} strokeWidth="3" />
      <rect x="44" y="30" width="52" height="5" rx="2.5" fill={INK} />
      <rect x="44" y="41" width="36" height="4" rx="2" fill={MUTED} />
      <rect x="42" y="56" width="80" height="26" rx="7" fill={TINT} stroke={ACCENT} strokeWidth="2.5" />
      <circle cx="56" cy="69" r="7" fill={ACCENT} />
      <path d="m52.5 69 2.5 2.5 4.5-5" fill="none" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="68" y="63" width="40" height="4" rx="2" fill={INK} />
      <rect x="68" y="71" width="26" height="3" rx="1.5" fill={MUTED} />
      <rect x="44" y="94" width="44" height="4" rx="2" fill={MUTED} />
      <circle cx="152" cy="88" r="20" fill={ACCENT} />
      <path d="M142 88h18m-6-7 7 7-7 7" fill="none" stroke={PAPER} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  );
}
