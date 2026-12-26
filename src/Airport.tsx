/* Stepped silhouettes on a shared pixel grid. */
function ridge(base: number, peaks: number[], step: number) {
  let d = "M0 112";
  for (let i = 0; i < peaks.length - 1; i++) {
    const n = 360 / (peaks.length - 1);
    for (let x = 0; x < n; x += step) {
      const h = peaks[i] + ((peaks[i + 1] - peaks[i]) * x) / n;
      d +=
        "V" +
        Math.round(base - h + Math.sin((i * n + x) * 0.45) * 1.4) +
        "H" +
        Math.min(360, i * n + x + step);
    }
  }
  return d + "V112Z";
}
const skyline = Array.from({ length: 80 }, (_, i) => {
  const h =
    3 +
    Math.floor((1 + Math.sin(i * 0.84)) * (4 + Math.cos(i * 2.1) * 3)) +
    (i % 17 === 0 ? 8 : 0);
  return (
    <g key={i} transform={"translate(" + i * 4.6 + " " + (94 - h) + ")"}>
      <path d={"M0 0h5v" + h + "H0zM1 0v-2h2v2z"} />
      {i % 3 !== 0 && (
        <path
          fill="#ffe4a2"
          opacity=".8"
          d="M1 2h1v1H1zm2 0h1v1H3zm0 3h1v1H3z"
        />
      )}
    </g>
  );
});
const lamps = Array.from({ length: 45 }, (_, i) => (
  <path
    key={i}
    fill={i % 5 === 0 ? "#ffad68" : "#ffebbb"}
    d={"M" + i * 8 + " 98h2v1h-2z"}
  />
));
export function Jet() {
  return (
    <svg viewBox="0 0 48 19" shapeRendering="crispEdges" aria-hidden="true">
      <path
        fill="var(--jet)"
        d="M0 2h6v2h3v2h3v2h10L15 1h6v1h3v2h4v2h3v2h9v1h3v2h3v1h2v2h-3v1H15v-1H9v-1H6v-2H2V8H1z"
      />
      <path fill="#9bb5fa" d="M6 11h4v1h36v2H15v-1H9v-1H6z" />
      <path
        fill="#5774cf"
        d="M1 3h4v2h3v2h2v1H3zM24 12h9v2h-3v1h-3v2h-4v1h-7z"
      />
      <path
        fill="#263355"
        d="M39 9h3v1h2v1h-5zM13 10h2v1h-2zm4 0h2v1h-2zm4 0h2v1h-2zm4 0h2v1h-2zm4 0h2v1h-2zm4 0h2v1h-2z"
      />
      <path className="beacon-pulse" fill="#ff825f" d="M15 17h3v2h-3z" />
    </svg>
  );
}
export function Airport() {
  return (
    <div className="airfield" aria-hidden="true">
      <div className="sun-disc" />
      <svg
        className="hills"
        viewBox="0 0 360 112"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <g fill="var(--vapor)">
          <path
            className="vapor"
            d="M-30 18h21v-3H2v-3h19v3h14v2h6v3h16v2H-30zM165 36h9v-3h11v-3h6v-2h13v3h12v4h18v2h-69zM281 15h24v-3h15V9h10V6h21v4h14v7h-84z"
          />
          <path
            opacity=".65"
            d="M34 51h42v2H34zM79 51h11v2H79zm92 12h58v2h-58zm55-6h28v1h-28zM260 41h72v2h-72zM22 27h86v1H22z"
          />
        </g>
        <path
          fill="var(--far)"
          d={ridge(84, [15, 36, 22, 31, 16, 24, 12, 8, 17, 14, 28, 33, 23], 3)}
        />
        <path
          fill="var(--mid)"
          d={ridge(91, [8, 19, 18, 14, 22, 14, 21, 9, 7, 16, 10, 21, 24], 3)}
        />
        <g fill="var(--city)">{skyline}</g>
        <path fill="#233052" d="M0 92h360v20H0z" />
        <path fill="#536187" d="M0 96h360v1H0zm0 8h360v1H0z" />
        <g className="runway-lamps">{lamps}</g>
        <path
          stroke="#afbada"
          strokeWidth="1"
          strokeDasharray="9 7"
          d="M0 102h360"
        />
        <path
          fill="#151d37"
          d="M0 106h40v-1h23v2h51v-1h28v1h73v-2h13v2h62v-1h70v6H0z"
        />
      </svg>
      <svg
        className="terminal"
        viewBox="0 0 118 62"
        shapeRendering="crispEdges"
      >
        <path
          fill="#192342"
          d="M0 60V46h8v-3h26V19h-3v-4h-2V7h5V4h7V0h1v4h8v3h5v8h-2v4h-3v26h8v-5h7v-2h2v2h13v-4h1v4h9v3h8v4h8v5h12v10H0z"
        />
        <path
          fill="#586eab"
          d="M30 9h23v5H30zm6 11h4v30h-4zm16 26h44v2H52zM2 48h30v2H2z"
        />
        <path fill="#98b3f9" d="M31 9h3v4h-3zm5 0h4v4h-4zm6 0h4v4h-4z" />
        <path fill="#ffd98b" d="M48 10h4v3h-4zM8 52h20v2H8zm46-2h41v3H54z" />
        <path
          stroke="#192342"
          strokeDasharray="1 4"
          strokeWidth="4"
          d="M9 53h22m24-2h41"
        />
        <path className="beacon-pulse" fill="#ff714d" d="M40 0h3v2h-3z" />
      </svg>
    </div>
  );
}
