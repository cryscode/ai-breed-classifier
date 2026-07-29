/**
 * Lightweight, hand-authored SVG illustrations + motifs.
 *
 * These are illustration ASSETS (open/original work), drawn in the exact brand
 * palette so the personality layer stays cohesive. Single-color marks use
 * `currentColor` so they inherit Tailwind text tokens; multi-color scenes use
 * the five brand hexes only.
 */

// Brand palette (kept local to the asset layer only).
const C = {
  blush: "#F2E4E8",
  blushLight: "#FAF3F6",
  mauve: "#725873",
  plum: "#3C2040",
  lav: "#AAABBF",
  lavLight: "#C7C8D6",
  peach: "#F2CAA7",
  peachLight: "#F8DCC2",
  peachDeep: "#E9B084",
} as const;

/** Single-color paw mark — inherits text color via currentColor. */
export function PawMark({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg viewBox="0 0 32 32" className={className} style={style} fill="currentColor" aria-hidden="true">
      <ellipse cx="16" cy="21" rx="7.5" ry="6" />
      <ellipse cx="7.5" cy="13" rx="3.4" ry="4.2" />
      <ellipse cx="13.2" cy="9" rx="3.4" ry="4.4" />
      <ellipse cx="18.8" cy="9" rx="3.4" ry="4.4" />
      <ellipse cx="24.5" cy="13" rx="3.4" ry="4.2" />
    </svg>
  );
}

/** Friendly dog + cat duo for the landing hero. */
export function HeroPets({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 380" className={className} role="img" aria-label="A friendly dog and cat">
      {/* soft backdrop */}
      <ellipse cx="230" cy="250" rx="205" ry="120" fill={C.peachLight} opacity="0.7" />
      <ellipse cx="230" cy="322" rx="150" ry="26" fill={C.mauve} opacity="0.12" />

      {/* floating paws + heart */}
      <g fill={C.peachDeep} opacity="0.7">
        <g transform="translate(58 60) scale(0.9)">
          <ellipse cx="0" cy="6" rx="7" ry="5.5" />
          <circle cx="-8" cy="-3" r="3.1" />
          <circle cx="-2.5" cy="-7" r="3.1" />
          <circle cx="3.5" cy="-7" r="3.1" />
          <circle cx="9" cy="-3" r="3.1" />
        </g>
      </g>
      <g fill={C.lav} opacity="0.7">
        <g transform="translate(404 130) scale(0.75)">
          <ellipse cx="0" cy="6" rx="7" ry="5.5" />
          <circle cx="-8" cy="-3" r="3.1" />
          <circle cx="-2.5" cy="-7" r="3.1" />
          <circle cx="3.5" cy="-7" r="3.1" />
          <circle cx="9" cy="-3" r="3.1" />
        </g>
      </g>
      <path
        d="M228 40c-6-11-24-9-24 4 0 9 12 16 24 24 12-8 24-15 24-24 0-13-18-15-24-4z"
        fill={C.peach}
        opacity="0.9"
      />

      {/* ---- CAT (left) ---- */}
      <g transform="translate(150 210)">
        <polygon points="-38,-58 -20,-28 -50,-30" fill={C.plum} />
        <polygon points="14,-58 30,-30 -2,-28" fill={C.plum} />
        <polygon points="-36,-52 -25,-33 -44,-34" fill={C.peach} />
        <polygon points="12,-52 24,-34 1,-33" fill={C.peach} />
        <circle cx="-12" cy="0" r="52" fill={C.plum} />
        <ellipse cx="-28" cy="18" rx="14" ry="11" fill={C.peach} opacity="0.45" />
        <ellipse cx="4" cy="18" rx="14" ry="11" fill={C.peach} opacity="0.45" />
        <circle cx="-28" cy="-6" r="8" fill={C.blushLight} />
        <circle cx="4" cy="-6" r="8" fill={C.blushLight} />
        <circle cx="-27" cy="-5" r="4" fill={C.plum} />
        <circle cx="5" cy="-5" r="4" fill={C.plum} />
        <path d="M-12 6 l-5 5 h10 z" fill={C.peachDeep} />
        <path d="M-12 11 q-6 8 -14 6 M-12 11 q6 8 14 6" stroke={C.mauve} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M-46 2 h-16 M-46 10 h-14 M22 2 h16 M22 10 h14" stroke={C.lavLight} strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* ---- DOG (right) ---- */}
      <g transform="translate(292 206)">
        <ellipse cx="-46" cy="-6" rx="18" ry="34" fill={C.mauve} transform="rotate(-14 -46 -6)" />
        <ellipse cx="46" cy="-6" rx="18" ry="34" fill={C.mauve} transform="rotate(14 46 -6)" />
        <circle cx="0" cy="0" r="56" fill={C.mauve} />
        <ellipse cx="0" cy="26" rx="34" ry="28" fill={C.peachLight} />
        <circle cx="-18" cy="-8" r="9" fill={C.blushLight} />
        <circle cx="18" cy="-8" r="9" fill={C.blushLight} />
        <circle cx="-17" cy="-6" r="4.5" fill={C.plum} />
        <circle cx="19" cy="-6" r="4.5" fill={C.plum} />
        <ellipse cx="0" cy="16" rx="9" ry="7" fill={C.plum} />
        <path d="M0 23 v10 q0 6 -8 6" stroke={C.plum} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M-4 40 q4 8 8 0 z" fill={C.peachDeep} />
      </g>
    </svg>
  );
}

/** Empty history: a magnifier over a paw. */
export function EmptyHistoryArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 180" className={className} role="img" aria-label="No scans yet">
      <ellipse cx="100" cy="150" rx="78" ry="16" fill={C.mauve} opacity="0.12" />
      <circle cx="88" cy="82" r="60" fill={C.peachLight} opacity="0.7" />
      <g fill={C.mauve} opacity="0.55">
        <ellipse cx="88" cy="92" rx="15" ry="12" />
        <circle cx="70" cy="72" r="6.5" />
        <circle cx="82" cy="63" r="6.5" />
        <circle cx="94" cy="63" r="6.5" />
        <circle cx="106" cy="72" r="6.5" />
      </g>
      <g>
        <circle cx="118" cy="70" r="42" fill="none" stroke={C.plum} strokeWidth="7" opacity="0.85" />
        <circle cx="118" cy="70" r="42" fill={C.lav} opacity="0.10" />
        <rect x="146" y="98" width="14" height="46" rx="7" transform="rotate(-45 153 121)" fill={C.plum} opacity="0.85" />
      </g>
    </svg>
  );
}

/** No curated data: a sleepy paw + question, friendly and non-alarming. */
export function NoDataArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="No breed data yet">
      <circle cx="60" cy="60" r="46" fill={C.lavLight} opacity="0.35" />
      <g fill={C.mauve} opacity="0.6">
        <ellipse cx="54" cy="70" rx="16" ry="13" />
        <circle cx="35" cy="49" r="7" />
        <circle cx="48" cy="40" r="7" />
        <circle cx="61" cy="40" r="7" />
        <circle cx="73" cy="49" r="7" />
      </g>
      <circle cx="86" cy="40" r="17" fill={C.peach} />
      <text x="86" y="47" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.plum} fontFamily="serif">
        ?
      </text>
    </svg>
  );
}
