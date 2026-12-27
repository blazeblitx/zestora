// Keep the pattern centred on the bottle as the copy below it changes height.
export function CitrusWheel({ colour }: { colour: string }) {
  return (
    <svg
      className="citrus-wheel"
      viewBox="-320 -320 640 640"
      style={{ color: colour }}
      aria-hidden="true"
      focusable="false"
    >
      <g className="citrus-slices">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30})`}>
            <path
              d="M-3 -28 Q-48 -103 -54 -201 Q-56 -222 -38 -226 Q4 -236 46 -225 Q62 -221 56 -200 Q17 -117 8 -30 Q5 -17 -3 -28Z"
              fill="currentColor"
              opacity={i % 2 ? 0.14 : 0.2}
            />
            <path
              d="M-42 -195 Q-43 -214 -28 -215 Q0 -221 30 -215 M-36 -165 Q-34 -146 -29 -128"
              stroke="#fff9df"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              opacity=".64"
            />
            <path
              d="M0 -118 Q-19 -157 -3 -165 Q12 -163 0 -118Z"
              fill="#fff9df"
              opacity=".76"
              transform={
                i % 2 ? "translate(9 -19) rotate(5)" : "translate(-7 2)"
              }
            />
          </g>
        ))}
      </g>
      <g className="citrus-sparks">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45})`}>
            <path
              d="M-74 -239 A250 250 0 0 1 74 -239"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              opacity=".22"
            />
            <path
              d="M0 -262 Q3 -284 18 -285 Q3 -287 0 -308 Q-2 -287 -18 -285 Q-2 -284 0 -262Z"
              fill={i % 2 ? "#fffced" : "currentColor"}
              opacity={i % 2 ? 0.93 : 0.36}
            />
            <circle cx="80" cy="-259" r="5" fill="currentColor" opacity=".26" />
            <circle cx="125" cy="-255" r="7" fill="#fffced" opacity=".83" />
          </g>
        ))}
      </g>
    </svg>
  );
}
