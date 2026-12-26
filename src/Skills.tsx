import type { CSSProperties } from "react";

// Each drawing is projected onto the top of its layer.
const layers = [
  {
    name: "Frontend",
    tools: ["HTML", "CSS", "React", "Next.js", "Tailwind CSS"],
    tone: "#7295ff",
    symbol: (
      <>
        <rect x="-23" y="-17" width="46" height="34" rx="3" />
        <path d="M-23 -8h46M-16 -13h1m5 0h1m-7 13H5m-21 8h12M14 6l7 13 3-6 6-2z" />
      </>
    ),
  },
  {
    name: "Backend",
    tools: ["Node.js", "Express", "REST APIs", "Redis", "BullMQ"],
    tone: "#4dbfa5",
    symbol: (
      <>
        {[-13, 5].map((y) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <rect x="-23" y="-3" width="46" height="14" rx="3" />
            <path d="M-15 4h1m6 0h1M4 4h11" />
          </g>
        ))}
      </>
    ),
  },
  {
    name: "Data",
    tools: ["PostgreSQL", "MongoDB", "MySQL", "Prisma"],
    tone: "#e8a35b",
    symbol: (
      <>
        <ellipse cx="0" cy="-14" rx="19" ry="7" />
        <path d="M-19 -14v28c0 10 38 10 38 0v-28m-38 14c0 10 38 10 38 0" />
      </>
    ),
  },
  {
    name: "Languages",
    tools: ["C", "C++", "Python", "JavaScript", "TypeScript", "Java"],
    tone: "#ac90eb",
    symbol: <path d="M-14 -12 -28 0 -14 12 M14 -12 28 0 14 12 M6 -19 -6 19" />,
  },
  {
    name: "Infrastructure & tools",
    tools: [
      "Docker",
      "Kubernetes",
      "AWS",
      "Git",
      "GitHub",
      "CI/CD",
      "Bash",
      "Postman",
    ],
    tone: "#8bb268",
    symbol: (
      <>
        <path d="M-23 15a11 11 0 0 1 0-22 16 16 0 0 1 31-2 12 12 0 1 1 7 24H-23z" />
        <path d="M-4 21V1m-8 8 8-8 8 8" />
      </>
    ),
  },
];

function Plate({ index }: { index: number }) {
  return (
    <svg className="plate" viewBox="0 0 240 136" fill="none" aria-hidden="true">
      <g strokeLinejoin="round" strokeWidth="1.25" stroke="var(--edge)">
        {["", "M120 114L231 60v12L120 126Z", "M9 60 120 114v12L9 72Z", ""].map(
          (d, i) => (
            <path
              key={i}
              className="wall"
              d={d}
              fill={i % 2 ? "var(--edge)" : "var(--side)"}
            />
          ),
        )}
      </g>
      <g transform="translate(120 60) scale(1 .485)">
        <g className="rotor">
          <path
            d="M0 -111 111 0 0 111 -111 0Z"
            stroke="var(--edge)"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            fill="var(--surface)"
          />
          <g transform="matrix(1 1 -1 1 0 0)">
            <path
              d="M-48 -48H48V48H-48z"
              stroke="var(--edge)"
              opacity=".55"
              strokeWidth="1.3"
            />
            <path
              d="M-42 -42h9m-9 0v9m84-9h-9m9 0v9m0 75h-9m9 0v-9m-84 9h9m-9 0v-9"
              stroke="var(--edge)"
              strokeWidth="2.5"
            />
            <g
              className="plate-symbol"
              transform="scale(1.16)"
              stroke="var(--print)"
              strokeWidth="3.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {layers[index].symbol}
            </g>
          </g>
        </g>
      </g>
      <g
        className="lights"
        fill="var(--print)"
        transform="matrix(1 .485 0 1 9 64)"
      >
        <path d="M14 0h4v4h-4zm8 0h4v4h-4zm8 0h4v4h-4z" />
      </g>
    </svg>
  );
}

export function Skills() {
  return (
    <section>
      <h2>Skills</h2>
      <dl className="stack">
        {layers.map(({ name, tools, tone }, index) => (
          <div
            key={name}
            className="layer"
            style={
              { "--tone": tone, zIndex: layers.length - index } as CSSProperties
            }
          >
            <dt>
              <Plate index={index} />
              {name}
            </dt>
            <dd>{tools.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
