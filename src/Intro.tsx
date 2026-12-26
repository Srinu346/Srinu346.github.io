export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <svg
        className="intro-svg"
        viewBox="0 0 800 300"
        preserveAspectRatio="xMidYMid slice"
      >
        <mask
          id="intro-mask"
          maskUnits="userSpaceOnUse"
          x="-100"
          y="-100"
          width="1000"
          height="500"
        >
          <path
            id="intro-reveal"
            d="M -40 235 C 150 245 230 80 400 140 S 620 250 700 125 S 790 30 860 15"
            fill="none"
            stroke="#fff"
            strokeWidth="8"
          />
        </mask>
        <path
          id="intro-path"
          d="M -40 235 C 150 245 230 80 400 140 S 620 250 700 125 S 790 30 860 15"
          fill="none"
          stroke="#ffc83d"
          strokeWidth="2"
          strokeDasharray="6 8"
          strokeLinecap="round"
          mask="url(#intro-mask)"
        />
        <g id="intro-plane">
          <polygon points="-16,-11 24,0 -16,11 -8,0" fill="#f3f0ea" />
          <polygon points="-8,0 24,0 -16,11" fill="#c9cfe6" />
        </g>
      </svg>
      <div className="intro-text">
        <span className="intro-name">Srinivas Akella</span>
        <span className="intro-role">Software Engineer</span>
      </div>
    </div>
  );
}
