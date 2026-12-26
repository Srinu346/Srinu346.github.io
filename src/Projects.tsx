export function Projects() {
  return (
    <section>
      <h2>Projects</h2>
      <div className="cases">
        <article className="case">
          <div className="shot">
            <div className="shot-bar" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <span>aero lab / wind tunnel</span>
            </div>
            <div className="shot-view">
              <img
                className="shot-img"
                src="img/aero-lab.jpg"
                width="840"
                height="471"
                loading="lazy"
                alt="Aero Lab wind tunnel simulation showing a Formula 1 car surrounded by colored airflow streamlines."
              />
            </div>
          </div>
          <div className="body">
            <h3>Aero Lab, an interactive virtual wind tunnel</h3>
            <ul className="points">
              <li>
                Runs 2D and 3D Lattice Boltzmann airflow simulations on the GPU
                using WebGPU compute shaders.
              </li>
              <li>
                Visualizes streamlines and surface pressure, with drag, lift and
                per-part force readouts for vehicle models.
              </li>
              <li>
                Supports custom 3D model uploads, adjustable aerodynamic setups,
                and comparisons with time and grid sensitivity checks.
              </li>
            </ul>
            <ul className="chips">
              <li>TypeScript</li>
              <li>WebGPU</li>
              <li>WGSL</li>
              <li>Three.js</li>
              <li>Vite</li>
            </ul>
            <div className="links">
              <a
                href="https://aero-sim-tawny.vercel.app/"
                target="_blank"
                rel="noopener"
              >
                Live demo &#8599;
              </a>
            </div>
          </div>
        </article>
        <article className="case flip">
          <div className="shot">
            <div className="shot-bar" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <span>codingarena / problems / two-sum</span>
            </div>
            <div className="shot-view">
              <img
                className="shot-img"
                src="img/codingarena.jpg"
                width="800"
                height="506"
                decoding="async"
                alt="CodingArena problem page: the Two Sum statement, a C++ solution in the code editor and an Accepted verdict from the judge."
              />
            </div>
          </div>
          <div className="body">
            <h3>CodingArena, an online judge</h3>
            <ul className="points">
              <li>
                Queues submissions with BullMQ and Redis across a four-service
                Turborepo monorepo, so intake and execution scale separately.
              </li>
              <li>
                Runs C++ and Python in network-isolated, resource-capped Docker
                containers and returns one of five verdicts.
              </li>
              <li>
                Uses two-token JWT authentication with refresh rotation, live
                contest timers and refresh-safe deep links.
              </li>
            </ul>
            <ul className="chips">
              <li>C++</li>
              <li>Python</li>
              <li>Docker</li>
              <li>Redis</li>
              <li>BullMQ</li>
              <li>Node.js</li>
              <li>PostgreSQL</li>
              <li>Prisma</li>
              <li>React</li>
            </ul>
            <div className="links">
              <a
                href="https://github.com/Srinu346/CodingArena"
                target="_blank"
                rel="noopener"
              >
                GitHub &#8599;
              </a>
            </div>
          </div>
        </article>
        <article className="case">
          <div className="shot">
            <div className="shot-bar" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <span>tradex / stocks / tcs</span>
            </div>
            <div className="shot-view">
              <img
                className="shot-img"
                src="img/tradex.jpg"
                width="800"
                height="506"
                decoding="async"
                alt="TradeX stock page: a candlestick chart for TCS beside a buy and sell panel."
              />
            </div>
          </div>
          <div className="body">
            <h3>TradeX, a trading simulator</h3>
            <ul className="points">
              <li>
                A market engine generates price moves of up to 2% and the OHLC
                data behind the charts.
              </li>
              <li>
                Buying and selling update holdings, balance and profit and loss
                in a React dashboard.
              </li>
              <li>
                TradingView Lightweight Charts offers candlestick, bar, area and
                line views, plus a news feed.
              </li>
            </ul>
            <ul className="chips">
              <li>React</li>
              <li>Express</li>
              <li>PostgreSQL</li>
              <li>Prisma</li>
              <li>Tailwind CSS</li>
            </ul>
            <div className="links">
              <a
                href="https://github.com/Srinu346/TradingApp"
                target="_blank"
                rel="noopener"
              >
                GitHub &#8599;
              </a>
              <a
                href="https://trading-app-blush.vercel.app"
                target="_blank"
                rel="noopener"
              >
                Live &#8599;
              </a>
            </div>
          </div>
        </article>
      </div>

      <div className="more">
        <article>
          <h3>ChatRoom</h3>
          <p>
            Join a room by its ID and talk. A WebSocket server tracks who is in
            each room.
          </p>
          <ul className="chips">
            <li>TypeScript</li>
            <li>WebSockets</li>
            <li>React</li>
          </ul>
          <div className="links">
            <a
              href="https://github.com/Srinu346/Chat-App-"
              target="_blank"
              rel="noopener"
            >
              GitHub &#8599;
            </a>
          </div>
        </article>
        <article>
          <h3>AI Wallpaper Generator</h3>
          <p>
            Describe a scene, pick an aspect ratio, and Gemini turns it into a
            wallpaper.
          </p>
          <ul className="chips">
            <li>Next.js</li>
            <li>Gemini API</li>
          </ul>
          <div className="links">
            <a
              href="https://ai-wallpaper-generator-topaz.vercel.app"
              target="_blank"
              rel="noopener"
            >
              Live &#8599;
            </a>
          </div>
        </article>
        <article>
          <h3>Open source</h3>
          <p>
            10+ pull requests to Keploy with bug fixes and features. A
            Hacktoberfest 2025 Super Contributor.
          </p>
          <ul className="chips">
            <li>Bug fixes</li>
            <li>Features</li>
            <li>Hacktoberfest</li>
          </ul>
          <div className="links">
            <a
              href="https://github.com/Srinu346"
              target="_blank"
              rel="noopener"
            >
              GitHub &#8599;
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
