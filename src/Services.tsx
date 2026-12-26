export function Services() {
  return (
    <section>
      <h2>How I can help</h2>
      <div className="services">
        <article className="svc">
          <svg className="svc-icon" viewBox="0 0 48 48" aria-hidden="true">
            <rect x="5" y="9" width="38" height="30" rx="3" />
            <path d="M5 16h38" />
            <circle cx="10" cy="12.5" r=".8" />
            <circle cx="14" cy="12.5" r=".8" />
            <circle cx="18" cy="12.5" r=".8" />
            <rect x="10" y="21" width="12" height="13" rx="1.5" />
            <path d="M27 22h11M27 27h11M27 32h7" />
          </svg>
          <h3>Web applications</h3>
          <div className="svc-text">
            <p>
              The interface and the systems behind it, built end to end so a
              first version can ship.
            </p>
            <p className="svc-stack">React, Next.js, Tailwind CSS</p>
          </div>
        </article>
        <article className="svc">
          <svg className="svc-icon" viewBox="0 0 48 48" aria-hidden="true">
            <ellipse cx="24" cy="11" rx="14" ry="5" />
            <path d="M10 11v26c0 2.8 6.3 5 14 5s14-2.2 14-5V11" />
            <path d="M10 20c0 2.8 6.3 5 14 5s14-2.2 14-5M10 29c0 2.8 6.3 5 14 5s14-2.2 14-5" />
          </svg>
          <h3>Backend and APIs</h3>
          <div className="svc-text">
            <p>
              Services, APIs and databases designed to stay dependable as a
              product grows.
            </p>
            <p className="svc-stack">Node.js, Express, PostgreSQL</p>
          </div>
        </article>
        <article className="svc">
          <svg className="svc-icon" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M24 5l17 9v20l-17 9-17-9V14z" />
            <path d="M7 14l17 9 17-9M24 23v20" />
            <path d="M15.5 9.5l17 9" />
          </svg>
          <h3>Systems and infrastructure</h3>
          <div className="svc-text">
            <p>
              Background processing, containers and deployment, so a product
              runs smoothly in production.
            </p>
            <p className="svc-stack">Docker, Redis, BullMQ, AWS</p>
          </div>
        </article>
        <article className="svc">
          <svg className="svc-icon" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M6 6v36h36" />
            <path d="M12 32l8-9 7 6 13-15" />
            <path d="M34 14h6v6" />
            <path d="M13 42v-4M21 42v-7M29 42v-5M37 42v-9" />
          </svg>
          <h3>Data-driven apps</h3>
          <div className="svc-text">
            <p>
              Dashboards, charts and live data views that make information easy
              to act on.
            </p>
            <p className="svc-stack">Charts, live updates, dashboards</p>
          </div>
        </article>
      </div>
    </section>
  );
}
