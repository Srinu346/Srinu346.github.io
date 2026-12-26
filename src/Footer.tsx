import { useEffect, useState, useRef } from "react";
import { Airport, Jet } from "./Airport";
type Place = { name: string; lat: number; lon: number };
function distance(place: Place, f: Aircraft) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((place.lat - f.lat) * rad) / 2) ** 2 +
    Math.cos(place.lat * rad) *
      Math.cos(f.lat * rad) *
      Math.sin(((place.lon - f.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(h, 1)));
}

const cities: Place[] = [
  { name: "Delhi", lat: 28.61, lon: 77.21 },
  { name: "Mumbai", lat: 19.08, lon: 72.88 },
  { name: "Bengaluru", lat: 12.97, lon: 77.59 },
  { name: "Hyderabad", lat: 17.39, lon: 78.49 },
  { name: "Dubai", lat: 25.2, lon: 55.27 },
  { name: "London", lat: 51.5, lon: -0.13 },
  { name: "New York", lat: 40.71, lon: -74.01 },
  { name: "Singapore", lat: 1.35, lon: 103.82 },
  { name: "Tokyo", lat: 35.68, lon: 139.69 },
  { name: "Sydney", lat: -33.87, lon: 151.21 },
];
type Aircraft = {
  id: string;
  code: string;
  model?: string;
  lat: number;
  lon: number;
  alt: number;
  speed?: number;
  track?: number;
  time: number;
};
type Feed = { now: number; flights: Aircraft[] };
const cell = (degrees: number) => Math.round(degrees * 2) / 2;
const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

function useTraffic(place: Place | null, active: boolean) {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    setFeed(null);
    setError("");
    if (!place || !active) return;
    // GitHub Pages serves the static build. Vercel hosts the flight feed.
    const origin =
      location.hostname === "srinu346.github.io"
        ? "https://www.srinivasakella.page"
        : "";
    const url =
      origin +
      "/api/flights?lat=" +
      cell(place.lat) +
      "&lon=" +
      cell(place.lon);
    const abort = new AbortController();
    let timer: number;
    async function poll() {
      let delay = 20000;
      try {
        const result = await fetch(url, {
          signal: abort.signal,
          referrerPolicy: "no-referrer",
        });
        if (result.status === 429) {
          delay =
            Math.max(120, Number(result.headers.get("Retry-After")) || 120) *
            1000;
          throw Error("Flight feed busy. Try again later.");
        }
        if (!result.ok) throw Error();
        const data: Feed = await result.json();
        if (!Array.isArray(data.flights) || !data.now) throw Error();
        if (!abort.signal.aborted) {
          setFeed(data);
          setError("");
        }
      } catch (e) {
        if (abort.signal.aborted) return;
        setFeed(null);
        setError(
          delay === 20000
            ? "Flight feed unavailable. Retrying in a minute."
            : "Flight feed busy. Try again later.",
        );
        delay = Math.max(delay, 60000);
      }
      if (!abort.signal.aborted) timer = window.setTimeout(poll, delay);
    }
    poll();
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [place, active]);
  return { feed, error };
}

export function Footer() {
  const [place, change] = useState<Place>(cities[5]);
  const [active, setActive] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const panel = useRef<HTMLDialogElement>(null);
  function showFlight(id: string) {
    select(id);
    panel.current?.showModal();
  }
  const [chosen, select] = useState("");
  const [paused, pause] = useState(false);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState("");
  const intent = useRef(0);
  const { feed, error } = useTraffic(place, active);
  function locate() {
    const seq = ++intent.current;
    if (!navigator.geolocation) {
      setNotice("Location unavailable. Choose a city instead.");
      return;
    }
    setLocating(true);
    setNotice("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (seq !== intent.current) return;
        setLocating(false);
        change({
          name: "Your location",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        if (seq !== intent.current) return;
        setLocating(false);
        setNotice("Location unavailable. Choose a city instead.");
      },
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 },
    );
  }
  const flights = (feed?.flights ?? [])
    .map((f) => ({ ...f, distance: distance(place, f) }))
    .filter((f) => f.distance <= 100)
    .sort((a, b) => a.distance - b.distance);
  const current = flights.find((f) => f.id === chosen) ?? flights[0];
  const shown = flights.slice(0, 3);
  if (current && !shown.includes(current)) shown[2] = current;
  const selectedCity = cities.indexOf(place);
  return (
    <footer ref={root} className="spotting">
      <div className={"spot-view" + (paused || !active ? " paused" : "")}>
        <Airport />
        <h2 className="signoff">Thanks for flying.</h2>
        {shown.map((f, i) => (
          <button
            key={i}
            className={"spot-jet lane-" + i}
            aria-haspopup="dialog"
            aria-label={"View flight " + f.code}
            onClick={() => showFlight(f.id)}
          >
            <span
              className={"jet-shape" + ((f.track ?? 90) > 180 ? " west" : "")}
            >
              <Jet />
            </span>
            <span className="spot-tag">{f.code}</span>
          </button>
        ))}
      </div>

      <div className="ground-bar">
        <span>© 2026 Srinivas Akella</span>
        <button
          className="open-sky"
          aria-haspopup="dialog"
          onClick={() => showFlight(chosen)}
        >
          Flights {selectedCity < 0 ? "near you" : "over " + place.name} ↗
        </button>
        <button
          onClick={() => pause(!paused)}
          aria-label={paused ? "Resume animation" : "Pause animation"}
        >
          {paused ? "▶" : "Ⅱ"}
        </button>
      </div>
      <dialog
        ref={panel}
        aria-labelledby="spot-title"
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <div className="flight-panel">
          <button
            className="close-sky"
            aria-label="Close flight details"
            onClick={() => panel.current?.close()}
          >
            ×
          </button>
          <header className="spot-head">
            <h2 id="spot-title">Flight details</h2>
            <div className="spot-place">
              <select
                aria-label="Explore a city"
                value={selectedCity}
                onChange={(e) => {
                  intent.current++;
                  setLocating(false);
                  setNotice("");
                  select("");
                  change(cities[Number(e.target.value)]);
                }}
              >
                {selectedCity < 0 && (
                  <option value="-1" disabled>
                    Your location
                  </option>
                )}
                {cities.map((city, i) => (
                  <option key={city.name} value={i}>
                    {city.name}
                  </option>
                ))}
              </select>
              <button
                className="locate"
                onClick={locate}
                disabled={locating}
                title="Only a rounded area is shared"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="8" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 0v5m0 14v5M0 12h5m14 0h5" />
                </svg>
                {locating ? "Locating…" : "Use my location"}
              </button>
            </div>
          </header>
          {notice && (
            <p role="status" className="notice">
              {notice}
            </p>
          )}
          <div className="spot-status">
            <span role="status">
              {error ||
                (!feed
                  ? "Checking the sky…"
                  : flights.length
                    ? flights.length + " aircraft within 100 km"
                    : "No signals within 100 km. Try another city.")}
            </span>
          </div>
          <div className="spot-strip">
            {current ? (
              <>
                <label>
                  Flight
                  <select
                    aria-label="Choose flight"
                    value={current.id}
                    onChange={(e) => select(e.target.value)}
                  >
                    {flights.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.code}
                      </option>
                    ))}
                  </select>
                </label>
                <dl>
                  {[
                    ["Aircraft", current.model || "—"],
                    ["Distance", current.distance.toFixed(1) + " km"],
                    [
                      "Altitude",
                      Math.round(current.alt).toLocaleString() + " ft",
                    ],
                    [
                      "Speed",
                      current.speed == null
                        ? "—"
                        : Math.round(current.speed * 1.852) + " km/h",
                    ],
                    [
                      "Heading",
                      current.track == null
                        ? "—"
                        : Math.round(current.track) + "°",
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <p>
                {error
                  ? "Flight details will appear when the feed reconnects."
                  : feed
                    ? "Receiver coverage varies by area."
                    : "Looking for nearby aircraft…"}
              </p>
            )}
          </div>
          <div className="spot-meta">
            <span>
              {current ? "Reported " + clock(current.time) + " · " : ""}
              Illustrated paths · Data from{" "}
              <a
                href="https://www.adsb.lol/"
                target="_blank"
                rel="noopener noreferrer"
              >
                adsb.lol
              </a>{" "}
              (
              <a
                href="https://opendatacommons.org/licenses/odbl/1-0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                ODbL
              </a>
              )
            </span>
          </div>
        </div>
      </dialog>
    </footer>
  );
}
