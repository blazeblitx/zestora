// Repeat the same crest every 260 units for a continuous wave at any size.
export default function ZestoraLogo() {
  return (
    <svg
      className="zestora-logo"
      viewBox="0 0 340 94"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <text
          id="zestora-type"
          x="168"
          y="81"
          textAnchor="middle"
          textLength="318"
          lengthAdjust="spacingAndGlyphs"
          fontSize="100"
          fontStyle="italic"
          fontWeight="bold"
          letterSpacing="-4"
        >
          Zestora
        </text>
        <clipPath id="zestora-letters">
          <use href="#zestora-type" />
        </clipPath>
        <path
          id="zestora-wave"
          d="M0 52 q65 -24 130 0 t130 0 t130 0 t130 0 t130 0 V170 H0Z"
        />
      </defs>
      <g clipPath="url(#zestora-letters)">
        <g className="soda-level">
          <use
            href="#zestora-wave"
            className="soda-wave soda-wave-back"
            fill="#47b8a4"
          />
          <use href="#zestora-wave" className="soda-wave" fill="currentColor" />
        </g>
      </g>
      <use
        href="#zestora-type"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
