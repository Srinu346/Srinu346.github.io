import { AirLetters } from "./AirLetters";
import { Skylark } from "./Skylark";
import { Role } from "./Role";
export function About() {
  return (
    <section className="about">
      <p className="eyebrow">
        <span className="name-origin" aria-hidden="true">
          Srinivas Akella
        </span>{" "}
        <span className="divider">·</span>
        <Role />
      </p>
      <AirLetters />
      <p className="lead">
        I'm a fourth-year Computer Science student at{" "}
        <span className="highlight">IIIT Agartala</span>, class of 2027. I build{" "}
        <span className="highlight">
          full-stack web applications and backend systems
        </span>
        , from the database to the user interface. I'm open to{" "}
        <span className="highlight">
          internships, full-time roles and freelance projects
        </span>
        .
      </p>
      <div className="actions">
        <a
          className="btn primary"
          href="mailto:alsrinivas.346@gmail.com?subject=Hello%20Srinivas"
        >
          Email me
        </a>
        <a
          className="btn"
          href="Srinivas-Akella-Resume.pdf"
          target="_blank"
          rel="noopener"
        >
          R&eacute;sum&eacute;{" "}
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.75"
            fill="none"
          >
            <path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5" />
          </svg>
        </a>
        <ul className="socials">
          <li>
            <a
              href="https://github.com/Srinu346"
              target="_blank"
              rel="noopener"
            >
              GitHub &#8599;
            </a>
          </li>
          <li>
            <a
              href="https://leetcode.com/u/srini345/"
              target="_blank"
              rel="noopener"
            >
              LeetCode &#8599;
            </a>
          </li>
          <li>
            <a
              href="https://www.linkedin.com/in/akellasrinivas03/"
              target="_blank"
              rel="noopener"
            >
              LinkedIn &#8599;
            </a>
          </li>
        </ul>
      </div>
      <div className="horizon" aria-hidden="true">
        <svg
          className="panorama"
          viewBox="0 0 320 60"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
        >
          <defs>
            <g id="cloud-pixels">
              <path
                d="M0 7h2V4h4V2h3V0h8v2h3v3h5v2h2v3H0Z"
                fill="currentColor"
              />
              <path d="M2 8h23v1H2z" fill="var(--accent)" opacity=".36" />
            </g>
            <g id="pine">
              <path d="M3 0h1v3h1v2h1v2H5v1h2v2H4v3H3v-3H0V8h2V7H1V5h1V3h1z" />
            </g>
          </defs>
          <g className="pixel-clouds" color="var(--mist)">
            <use href="#cloud-pixels" x="22" y="6" />
            <use href="#cloud-pixels" x="143" y="12" />
            <use href="#cloud-pixels" x="272" y="4" />
          </g>
          <path
            fill="var(--mist)"
            d="M0 34h13v-4h8v-4h8v-3h6v4h6v4h6v3h6v4h16v4h28v-4h12v-4h9v-4h7v-4h8v-4h8v-3h6v4h6v4h6v4h9v4h9v4h16v-4h8v-4h8v-4h12v4h8v4h16v4h30v-4h8v-4h10v-4h7v-4h8v-4h6v4h6v33H0Z"
          />
          <path
            fill="var(--ridge)"
            d="M0 36h10v2h8v2h8v2h9v2h10v2h16v2h28v-2h15v-2h12v-2h10v-2h10v-2h7v-2h12v2h10v2h9v2h18v2h16v-2h12v-2h23v2h35v-3h13v-3h16v-3h13v27H0Z"
          />
          <g fill="var(--trees)">
            {[
              0, 6, 12, 20, 27, 34, 108, 115, 119, 176, 183, 192, 279, 285, 290,
              297, 303, 309, 315,
            ].map((x, i) => (
              <use key={x} href="#pine" x={x} y={39 - ((i * 7) % 8)} />
            ))}
          </g>
          <g transform="translate(229 8)">
            <path
              fill="var(--trees)"
              d="M7 41V19H5v-4H3V7h2V5h6V1h1v4h6v2h2v8h-2v4h-2v22Z"
            />
            <path
              fill="#8da2fb"
              d="M4 9h4v4H4zm5 0h5v4H9zm6 0h4v4h-4zM8 20h2v19H8z"
            />
            <path fill="#ffc83d" d="M10 0h3v2h-3zm3 10h1v3h-1z" />
            <path fill="var(--trees)" d="M21 41V28h3v-2h4v-2h12v2h4v2h3v13z" />
            <path fill="var(--ridge)" d="M24 32h20v8H24z" />
            <path fill="#ffc83d" d="M25 30h3v1h-3zm5 0h3v1h-3zm5 0h3v1h-3z" />
          </g>
          <path
            fill="var(--trees)"
            d="M0 45h40v3h38v2h35v-2h25v-2h20v2h44v-2h22v1h54v-3h42v16H0Z"
          />
        </svg>
        <Skylark />
      </div>
    </section>
  );
}
