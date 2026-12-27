// The artwork and the frond pivots share the lagoon's native coordinates.
// Negative widths grow towards the left, with the leaf tips still hanging down.
const branches = [
  [142, 9, 385, 17],
  [147, 2, 498, -4],
  [150, 10, 296, 38],
  [1535, 40, -469, -14],
  [1541, 54, -380, -26],
  [1544, 61, -286, -42],
  [1564, 430, -181, -8],
  [1565, 428, -163, -32],
  [1561, 425, 148, 12],
];

function PalmFronds() {
  return (
    <svg viewBox="0 0 1672 941" preserveAspectRatio="none" focusable="false">
      <defs>
        <g
          id="lagoon-frond"
          stroke="#27451e"
          strokeWidth="0.85"
          strokeLinejoin="round"
        >
          {Array.from({ length: 26 }, (_, j) => {
            const t = (j + 1) / 27;
            // Keep the SVG attribute identical across server and browser math libraries.
            const length = (Math.sin(Math.PI * t) ** 0.64).toFixed(4);
            return (
              <g
                key={j}
                transform={`translate(${300 * t} ${160 * t * t - 116 * t}) scale(${length})`}
              >
                <path
                  d="M-5 0 Q16 18 20 80 Q11 23 -9 -2Z"
                  fill={j % 2 ? "#70a021" : "#568722"}
                />
                <path
                  d="M0 0 Q31 17 39 72 Q25 28 -4 0Z"
                  fill={j % 3 ? "#c2d938" : "#e7e447"}
                />
              </g>
            );
          })}
          <path d="M0 4Q150 -58 300 44Q152 -65 0 -3Z" fill="#f2e766" />
        </g>
      </defs>
      {branches.map(([x, y, width, angle], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${width / 300} ${Math.abs(width) / 300})`}
        >
          <g
            className="palm-joint"
            style={{
              animationDelay: `-${i * 1.3}s`,
              animationDuration: `${3.8 + (i % 4) * 0.55}s`,
            }}
          >
            <use href="#lagoon-frond" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function Forest() {
  return (
    <div className="tropics" aria-hidden="true">
      <div className="tropical-sky">
        <div className="lagoon-art">
          <PalmFronds />
        </div>
        <div className="summer-sun" />
        <div className="lagoon-water">
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${30 + ((i * 17) % 41)}%`,
                top: `${85.8 + ((i * 2.7) % 6.4)}%`,
                animationDelay: `-${i * 0.91}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
